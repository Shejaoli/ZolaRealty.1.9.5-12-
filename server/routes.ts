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
  if (req.session && (req.session as any).user) {
    return next();
  }
  return res.status(401).json({ error: "Unauthorized" });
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
        if (!l.title.toLowerCase().includes(query) && !(l.description || "").toLowerCase().includes(query)) {
          return false;
        }
      }
      
      if (minPrice !== undefined || maxPrice !== undefined) {
        // Handle numeric or string price
        const priceValue = typeof l.price === 'number' ? l.price : Number((l.price || "0").replace(/[^0-9.]/g, ''));
        if (minPrice !== undefined && priceValue < minPrice) return false;
        if (maxPrice !== undefined && priceValue > maxPrice) return false;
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
    const posts = await storage.getBlogs();
    res.json(posts);
  });

  app.get("/api/public/blogs/:slug", async (req, res) => {
    const post = await storage.getBlogBySlug(req.params.slug);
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
  app.get("/api/admin/listings", requireAdmin, async (_req, res) => {
    try {
      const listings = await storage.getListings();
      res.json(listings);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch listings" });
    }
  });

  app.post("/api/admin/listings", requireAdmin, async (req, res) => {
    try {
      if (!req.body.title) {
        return res.status(400).json({ message: "Title is required" });
      }
      if (req.body.price !== undefined && isNaN(Number(req.body.price))) {
        return res.status(400).json({ message: "Price must be numeric" });
      }
      const listing = await storage.createListing(req.body);
      res.status(201).json(listing);
    } catch (err) {
      res.status(500).json({ message: "Failed to create listing" });
    }
  });

  app.put("/api/admin/listings/:id", requireAdmin, async (req, res) => {
    try {
      if (req.body.price !== undefined && isNaN(Number(req.body.price))) {
        return res.status(400).json({ message: "Price must be numeric" });
      }
      const listing = await storage.updateListing(Number(req.params.id), req.body);
      res.json(listing);
    } catch (err) {
      res.status(500).json({ message: "Failed to update listing" });
    }
  });

  app.delete("/api/admin/listings/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteListing(Number(req.params.id));
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Failed to delete listing" });
    }
  });

  // Contacts Routes
  app.post("/api/public/contacts", async (req, res) => {
    try {
      const input = insertLeadSchema.parse(req.body);
      const contact = await storage.createLead(input);
      res.status(201).json(contact);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  // Clean up old route handlers
  /* 
  Removed redundant old route handlers to prevent conflicts with new /api/admin paths
  */

  // Blogs Routes
  app.get("/api/admin/blogs", requireAdmin, async (_req, res) => {
    try {
      const blogsData = await storage.getBlogs();
      res.json(blogsData);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch blogs" });
    }
  });

  app.post("/api/admin/blogs", requireAdmin, async (req, res) => {
    try {
      if (!req.body.title) {
        return res.status(400).json({ message: "Title is required" });
      }
      if (!req.body.slug) {
        return res.status(400).json({ message: "Slug is required" });
      }
      const existing = await storage.getBlogBySlug(req.body.slug);
      if (existing) return res.status(400).json({ message: "Slug already exists" });
      
      const blog = await storage.createBlog(req.body);
      res.status(201).json(blog);
    } catch (err) {
      res.status(500).json({ message: "Failed to create blog" });
    }
  });

  app.put("/api/admin/blogs/:id", requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (req.body.slug) {
        const existing = await storage.getBlogBySlug(req.body.slug);
        if (existing && existing.id !== id) {
          return res.status(400).json({ message: "Slug already exists" });
        }
      }
      const blog = await storage.updateBlog(id, req.body);
      res.json(blog);
    } catch (err) {
      res.status(500).json({ message: "Failed to update blog" });
    }
  });

  app.delete("/api/admin/blogs/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteBlog(Number(req.params.id));
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Failed to delete blog" });
    }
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

  app.put("/api/admin/leads/:id", requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const lead = await storage.updateLead(id, req.body);
      res.json(lead);
    } catch (err) {
      res.status(500).json({ message: "Failed to update lead" });
    }
  });

  app.delete("/api/admin/leads/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteLead(Number(req.params.id));
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Failed to delete lead" });
    }
  });

  app.get("/api/admin/leads/:id", requireAdmin, async (req, res) => {
    const lead = await storage.getLead(Number(req.params.id));
    if (!lead) return res.status(404).json({ message: "Lead not found" });
    res.json(lead);
  });

  // Backward compatibility routes for old frontend
  app.get("/api/admin/contacts", requireAdmin, async (req, res) => {
    const leads = await storage.getLeads();
    res.json(leads);
  });

  app.get("/api/admin/posts", requireAdmin, async (req, res) => {
    const blogsData = await storage.getBlogs();
    res.json(blogsData);
  });

  // Admin User Management Routes (OWNER only)
  app.get("/api/admin/users", requireAdmin, async (req, res) => {
    if ((req.user as any).role !== "owner") {
      return res.status(403).json({ message: "Only owners can manage users" });
    }
    const usersData = await storage.getUsers();
    res.json(usersData.map(({ password, ...u }: any) => u));
  });

  app.post("/api/admin/users", requireAdmin, async (req, res) => {
    if ((req.user as any).role !== "owner") {
      return res.status(403).json({ message: "Only owners can manage users" });
    }
    try {
      const existing = await storage.getUserByUsername(req.body.username);
      if (existing) return res.status(400).json({ message: "Username already exists" });
      const user = await storage.createUser(req.body);
      const { password, ...userWithoutPassword } = user as any;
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
    const owners = allUsers.filter((u: any) => u.role === "owner");
    const userToDelete = allUsers.find((u: any) => u.id === id);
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
