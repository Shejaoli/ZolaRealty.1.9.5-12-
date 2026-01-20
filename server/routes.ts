import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth } from "./auth";
import multer from "multer";
import path from "path";
import express from "express";
import { eq, and, ne } from "drizzle-orm";
import { db } from "./db";
import { users, insertLeadSchema } from "@shared/schema";

import sharp from "sharp";
import fs from "fs/promises";

// Rate limiting for lead submissions
const leadSubmissions = new Map<string, number>();
const MAX_SUBMISSIONS = 5;
const RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hour

// Admin middleware
function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated() || !req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const user = req.user as any;
  if (user.role !== "admin" && user.role !== "owner") {
    return res.status(403).json({ message: "Forbidden - Admin access required" });
  }
  next();
}

const upload = multer({
  storage: multer.diskStorage({
    destination: "./uploads",
    filename: (_req: any, file: any, cb: any) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
    },
  }),
  fileFilter: (_req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only JPEG, PNG and WebP are allowed."));
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  }
});

export async function registerRoutes(
  app: Express
): Promise<Server> {
  // Setup Auth
  setupAuth(app);

  // Serve uploads statically with fallback logic
  const serveWithFallback = (dir?: string) => {
    return async (req: express.Request, res: express.Response, next: express.NextFunction) => {
      const fileName = req.params.filename;
      const filePath = dir ? path.join("uploads", dir, fileName) : path.join("uploads", fileName);
      
      try {
        await fs.access(filePath);
        res.sendFile(path.resolve(filePath));
      } catch {
        if (dir) {
          // Fallback to original
          const originalPath = path.join("uploads", fileName);
          try {
            await fs.access(originalPath);
            res.sendFile(path.resolve(originalPath));
          } catch {
            next();
          }
        } else {
          next();
        }
      }
    };
  };

  app.get("/uploads/large/:filename", serveWithFallback("large"));
  app.get("/uploads/thumb/:filename", serveWithFallback("thumb"));
  app.use("/uploads", express.static("uploads"));

  // Public READ-ONLY API for listings
  app.get("/api/public/listings", async (req, res) => {
    const q = req.query.q as string | undefined;
    const minPrice = req.query.minPrice ? Number(req.query.minPrice) : undefined;
    const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : undefined;
    const page = req.query.page ? Number(req.query.page) : 1;
    const pageSize = 9;

    const allListings = await storage.getListings();
    
    let filtered = allListings.filter(l => {
      if (q) {
        const query = q.toLowerCase();
        if (!l.title.toLowerCase().includes(query) && !l.description.toLowerCase().includes(query)) {
          return false;
        }
      }
      
      if (minPrice !== undefined || maxPrice !== undefined) {
        // Extract numeric value from price string (e.g. "$1,200/mo" -> 1200)
        const numericPrice = Number(l.price.replace(/[^0-9]/g, ''));
        if (minPrice !== undefined && numericPrice < minPrice) return false;
        if (maxPrice !== undefined && numericPrice > maxPrice) return false;
      }
      
      return true;
    });

    const totalResults = filtered.length;
    const totalPages = Math.ceil(totalResults / pageSize);
    const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

    res.json({
      data: paginated,
      page,
      totalPages,
      totalResults
    });
  });

  // Public READ-ONLY API for blogs
  app.get("/api/public/blogs", async (_req, res) => {
    const posts = await storage.getPosts();
    res.json(posts);
  });

  app.get("/api/public/blogs/:slug", async (req, res) => {
    const post = await storage.getPostBySlug(req.params.slug);
    if (!post) return res.status(404).json({ message: "Post not found" });
    res.json(post);
  });

  // Image Upload Route
  app.post("/api/admin/upload", requireAdmin, upload.single("image"), async (req: any, res) => {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    try {
      const filename = req.file.filename;
      const inputPath = req.file.path;

      // Optimize Large
      await sharp(inputPath)
        .resize(1200, null, { withoutEnlargement: true })
        .webp({ quality: 80 })
        .toFile(path.join("uploads/large", filename));

      // Optimize Thumbnail
      await sharp(inputPath)
        .resize(300, 300, { fit: "cover" })
        .webp({ quality: 80 })
        .toFile(path.join("uploads/thumb", filename));

      res.json({ url: filename });
    } catch (err) {
      console.error("Image processing error:", err);
      // Even if optimization fails, we have the original
      res.json({ url: req.file.filename });
    }
  });

  // Listings Routes
  app.get(api.listings.list.path, requireAdmin, async (req, res) => {
    const listings = await storage.getListings();
    res.json(listings);
  });

  app.get(api.listings.get.path, requireAdmin, async (req, res) => {
    const listing = await storage.getListing(Number(req.params.id));
    if (!listing) return res.status(404).json({ message: "Listing not found" });
    res.json(listing);
  });

  app.post(api.listings.create.path, requireAdmin, async (req, res) => {
    try {
      const input = api.listings.create.input.parse(req.body);
      const listing = await storage.createListing(input);
      res.status(201).json(listing);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.put(api.listings.update.path, requireAdmin, async (req, res) => {
    try {
      const input = api.listings.update.input.parse(req.body);
      const listing = await storage.updateListing(Number(req.params.id), input);
      res.json(listing);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.delete(api.listings.delete.path, requireAdmin, async (req, res) => {
    await storage.deleteListing(Number(req.params.id));
    res.status(204).send();
  });

  // Contacts Routes
  app.post(api.contacts.create.path, async (req, res) => {
    try {
      const input = api.contacts.create.input.parse(req.body);
      const contact = await storage.createContact(input);
      res.status(201).json(contact);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.get(api.contacts.list.path, requireAdmin, async (req, res) => {
    const contacts = await storage.getContacts();
    res.json(contacts);
  });

  // Posts Routes
  app.get(api.posts.list.path, async (req, res) => {
    const posts = await storage.getPosts();
    res.json(posts);
  });

  app.get(api.posts.get.path, async (req, res) => {
    const post = await storage.getPostBySlug(req.params.slug);
    if (!post) return res.status(404).json({ message: "Post not found" });
    res.json(post);
  });

  app.post(api.posts.create.path, requireAdmin, async (req, res) => {
    try {
      const input = api.posts.create.input.parse(req.body);
      const post = await storage.createPost(input);
      res.status(201).json(post);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.put(api.posts.update.path, requireAdmin, async (req, res) => {
    try {
      const input = api.posts.update.input.parse(req.body);
      const post = await storage.updatePost(Number(req.params.id), input);
      res.json(post);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.delete(api.posts.delete.path, requireAdmin, async (req, res) => {
    await storage.deletePost(Number(req.params.id));
    res.status(204).send();
  });

  // Leads Routes
  app.post("/api/public/leads", async (req, res) => {
    try {
      const ip = req.ip || "unknown";
      const now = Date.now();
      const userSubmissions = leadSubmissions.get(ip) || 0;
      
      // Basic rate limiting check
      if (userSubmissions >= MAX_SUBMISSIONS) {
        return res.status(429).json({ message: "Too many submissions. Please try again later." });
      }

      const input = insertLeadSchema.parse(req.body);
      const lead = await storage.createLead(input);
      
      // Update rate limit
      leadSubmissions.set(ip, userSubmissions + 1);
      setTimeout(() => {
        const current = leadSubmissions.get(ip) || 0;
        if (current > 0) leadSubmissions.set(ip, current - 1);
      }, RATE_LIMIT_WINDOW);

      res.status(201).json(lead);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.get("/api/admin/leads", requireAdmin, async (req, res) => {
    const leads = await storage.getLeads();
    res.json(leads);
  });

  // Admin User Management Routes (OWNER only)
  app.get("/api/admin/users", requireAdmin, async (req, res) => {
    if ((req.user as any).role !== "owner") {
      return res.status(403).json({ message: "Only owners can manage users" });
    }
    const usersData = await storage.getUsers();
    res.json(usersData.map(({ password, ...u }) => u));
  });

  app.post("/api/admin/users", requireAdmin, async (req, res) => {
    if ((req.user as any).role !== "owner") {
      return res.status(403).json({ message: "Only owners can manage users" });
    }
    try {
      const existing = await storage.getUserByUsername(req.body.username);
      if (existing) return res.status(400).json({ message: "Username already exists" });
      const user = await storage.createUser(req.body);
      const { password, ...userWithoutPassword } = user;
      res.status(201).json(userWithoutPassword);
    } catch (err) {
      res.status(500).json({ message: "Failed to create user" });
    }
  });

  app.delete("/api/admin/users/:id", requireAdmin, async (req, res) => {
    if ((req.user as any).role !== "owner") {
      return res.status(403).json({ message: "Only owners can manage users" });
    }
    const id = Number(req.params.id);
    if (id === (req.user as any).id) {
      return res.status(400).json({ message: "Cannot delete yourself" });
    }
    // Prevent deleting the last owner
    const allUsers = await storage.getUsers();
    const owners = allUsers.filter(u => u.role === "owner");
    const userToDelete = allUsers.find(u => u.id === id);
    if (userToDelete?.role === "owner" && owners.length <= 1) {
      return res.status(400).json({ message: "Cannot delete the last owner" });
    }
    await storage.deleteUser(id);
    res.status(204).send();
  });

  const httpServer = createServer(app);
  return httpServer;
}

async function seedDatabase() {
  // Seeding disabled for static mode
}
