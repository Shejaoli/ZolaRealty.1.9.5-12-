import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertLeadSchema, insertListingSchema, insertBlogSchema } from "@shared/schema";
import express from "express";
import path from "path";
import fs from "fs/promises";
import { requireAdmin, requireSuper } from "./auth";
import bcrypt from "bcryptjs";
import { insertUserSchema } from "@shared/schema";
import multer from "multer";
import { sendAdminAlert } from "./email";
import { log } from "./index";

const storage_config = multer.diskStorage({
  destination: async (req, file, cb) => {
    try {
      const { entityType } = req.body;
      const subDir = entityType === "listing" ? "listings" : entityType === "blog" ? "blogs" : "misc";
      const uploadDir = path.join(process.cwd(), "uploads", subDir);
      
      // Ensure directory exists with recursive mkdir
      await fs.mkdir(uploadDir, { recursive: true });
      
      // Verify write access by attempting to create a temporary file
      const testFile = path.join(uploadDir, `.write-test-${Date.now()}`);
      try {
        await fs.writeFile(testFile, "");
        await fs.unlink(testFile);
      } catch (writeErr) {
        log(`Permission check failed for ${uploadDir}: ${writeErr}`, "error");
        return cb(new Error(`Server storage permission error: ${writeErr.message}`), uploadDir);
      }
      
      cb(null, uploadDir);
    } catch (err: any) {
      log(`Upload directory setup error: ${err.message}`, "error");
      cb(new Error(`Server storage setup error: ${err.message}`), "");
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const sanitizedName = file.originalname.replace(/[^a-z0-9.]/gi, '-').toLowerCase();
    cb(null, `${uniqueSuffix}-${sanitizedName}`);
  }
});

const upload = multer({ 
  storage: storage_config,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only images are allowed"));
    }
  },
  limits: { fileSize: 5 * 1024 * 1024 }
});

export async function registerRoutes(
  app: Express
): Promise<Server> {
  // Serve uploads statically
  const absoluteUploadsPath = path.join(process.cwd(), "uploads");
  try {
    await fs.mkdir(absoluteUploadsPath, { recursive: true });
    
    // Explicit permission check for VPS/PM2 environment
    await fs.access(absoluteUploadsPath, fs.constants.W_OK);
    const stats = await fs.stat(absoluteUploadsPath);
    log(`Permissions verified for uploads path: ${absoluteUploadsPath} (Mode: ${stats.mode.toString(8)})`);
  } catch (err: any) {
    if (err.code === 'EACCES') {
      log(`CRITICAL: Permission denied for upload directory ${absoluteUploadsPath}. PM2 user lacks write access.`, "error");
    } else {
      log(`Warning: Could not stabilize upload directory: ${err.message}`, "error");
    }
  }
  app.use("/uploads", express.static(absoluteUploadsPath, {
    maxAge: '1d',
    etag: true,
    index: false
  }));

  app.post("/api/admin/upload", requireAdmin, (req, res, next) => {
    upload.single("image")(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        return res.status(400).json({ message: `Multer error: ${err.message}` });
      } else if (err) {
        return res.status(500).json({ message: `Upload error: ${err.message}` });
      }
      next();
    });
  }, async (req, res) => {
    if (!req.file) return res.status(400).json({ message: "No file uploaded or file rejected" });
    
    const { entityType, entityId } = req.body;
    if (!entityType) return res.status(400).json({ message: "entityType is required" });

    // Ensure we use the relative path for the database, but it must be consistent
    const subDir = entityType === "listing" ? "listings" : entityType === "blog" ? "blogs" : "misc";
    const filePath = `/uploads/${subDir}/${req.file.filename}`;
    
    try {
      // Ensure directory exists (useful for VPS)
      const absoluteDir = path.join(process.cwd(), "uploads", subDir);
      await fs.mkdir(absoluteDir, { recursive: true });

      const mediaItem = await storage.createMedia({
        entityType,
        entityId: entityId ? parseInt(entityId) : null,
        filePath,
        sortOrder: 0,
        uploadedBy: (req.user as any).id
      });
      
      // Double check that the file exists on disk where we think it is
      const absolutePath = path.join(process.cwd(), filePath);
      try {
        await fs.access(absolutePath);
        log(`Upload confirmed: File exists at ${absolutePath}`);
      } catch (err) {
        log(`CRITICAL: Uploaded file missing at ${absolutePath}. Check multer destination/filename logic.`, "error");
      }
      
      res.json(mediaItem);
    } catch (err: any) {
      log(`Database error during upload: ${err.message}`, "error");
      res.status(500).json({ message: `Database error: ${err.message}` });
    }
  });

  app.get("/api/admin/media/:type/:id", requireAdmin, async (req, res) => {
    try {
      const items = await storage.getMedia(req.params.type, parseInt(req.params.id));
      res.json(items);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.delete("/api/admin/media/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteMedia(parseInt(req.params.id));
      res.status(204).end();
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.patch("/api/admin/media/:id/order", requireAdmin, async (req, res) => {
    try {
      await storage.updateMediaOrder(parseInt(req.params.id), req.body.sortOrder);
      res.status(204).end();
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  // Public READ-ONLY API for listings
  app.get("/api/public/listings", async (req, res) => {
    const q = req.query.q as string | undefined;
    const minPrice = req.query.minPrice ? Number(req.query.minPrice) : undefined;
    const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : undefined;
    const page = req.query.page ? Number(req.query.page) : 1;
    const pageSize = 9;

    const allListings = await storage.getApprovedListings();
    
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
    const posts = await storage.getApprovedBlogs();
    res.json(posts);
  });

  app.get("/api/public/blogs/:slug", async (req, res) => {
    const post = await storage.getBlogBySlug(req.params.slug);
    if (!post || !post.approved || post.deleted) return res.status(404).json({ message: "Post not found" });
    res.json(post);
  });

  app.get("/api/public/listings/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const listing = await storage.getListing(id);
      if (!listing || !listing.approved || listing.deleted) return res.status(404).json({ message: "Listing not found" });
      res.json(listing);
    } catch (err: any) {
      res.status(400).json({ message: "Invalid listing ID" });
    }
  });

  // Public Contact Route
  app.post("/api/public/contacts", async (req, res) => {
    try {
      const input = insertLeadSchema.parse(req.body);
      const contact = await storage.createLead(input);
      res.status(201).json(contact);
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to create lead" });
    }
  });

  // Admin Listings CRUD
  app.get("/api/admin/listings", requireAdmin, async (_req, res) => {
    const allListings = await storage.getListings();
    res.json(allListings);
  });

  app.get("/api/admin/moderation", requireSuper, async (_req, res) => {
    const listings = await storage.getPendingListings();
    const blogs = await storage.getPendingBlogs();
    res.json({ listings, blogs });
  });

  app.post("/api/admin/listings", requireAdmin, async (req, res) => {
    try {
      const input = insertListingSchema.parse(req.body);
      const listing = await storage.createListing(input);
      await storage.createAuditLog({
        userId: (req.user as any).id,
        action: "create",
        entityType: "listing",
        entityId: listing.id
      });
      if ((req.user as any).role === "sub") {
        await storage.createNotification({
          message: "New listing pending approval",
          entityType: "listing",
          entityId: listing.id
        });
        await sendAdminAlert({
          type: "listing",
          title: listing.title,
          entityId: listing.id
        });
      }
      res.status(201).json(listing);
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to create listing" });
    }
  });

  app.patch("/api/admin/listings/:id", requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const oldListing = await storage.getListing(id);
      if (oldListing) {
        await storage.createVersion("listing", id, oldListing, (req.user as any).id);
      }
      const listing = await storage.updateListing(id, req.body);
      await storage.createAuditLog({
        userId: (req.user as any).id,
        action: "edit",
        entityType: "listing",
        entityId: id
      });
      if ((req.user as any).role === "sub") {
        await storage.createNotification({
          message: "Listing updated — approval needed",
          entityType: "listing",
          entityId: id
        });
        const currentListing = await storage.getListing(id);
        if (currentListing && !currentListing.approved) {
          await sendAdminAlert({
            type: "listing",
            title: currentListing.title,
            entityId: id
          });
        }
      }
      res.json(listing);
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to update listing" });
    }
  });

  app.put("/api/admin/listings/:id/approve", requireSuper, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const listing = await storage.updateListing(id, { approved: true });
      await storage.createAuditLog({
        userId: (req.user as any).id,
        action: "approve",
        entityType: "listing",
        entityId: id
      });
      res.json(listing);
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to approve listing" });
    }
  });

  app.delete("/api/admin/listings/:id", requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.softDeleteListing(id);
      await storage.createAuditLog({
        userId: (req.user as any).id,
        action: "soft_delete",
        entityType: "listing",
        entityId: id
      });
      res.status(204).end();
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to delete listing" });
    }
  });

  app.get("/api/admin/trash", requireAdmin, async (_req, res) => {
    const listings = await storage.getDeletedListings();
    const blogs = await storage.getDeletedBlogs();
    res.json({ listings, blogs });
  });

  app.put("/api/admin/listings/:id/restore", requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const listing = await storage.restoreListing(id);
      await storage.createAuditLog({
        userId: (req.user as any).id,
        action: "restore",
        entityType: "listing",
        entityId: id
      });
      res.json(listing);
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to restore listing" });
    }
  });

  app.delete("/api/admin/listings/:id/permanent", requireSuper, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.permanentDeleteListing(id);
      await storage.createAuditLog({
        userId: (req.user as any).id,
        action: "permanent_delete",
        entityType: "listing",
        entityId: id
      });
      res.status(204).end();
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to permanently delete listing" });
    }
  });

  // Admin Blogs CRUD
  app.get("/api/admin/blogs", requireAdmin, async (_req, res) => {
    const posts = await storage.getBlogs();
    res.json(posts);
  });

  app.post("/api/admin/blogs", requireAdmin, async (req, res) => {
    try {
      const input = insertBlogSchema.parse(req.body);
      const existing = await storage.getBlogBySlug(input.slug);
      if (existing) {
        return res.status(400).json({ message: "Slug already exists" });
      }
      const post = await storage.createBlog(input);
      await storage.createAuditLog({
        userId: (req.user as any).id,
        action: "create",
        entityType: "blog",
        entityId: post.id
      });
      if ((req.user as any).role === "sub") {
        await storage.createNotification({
          message: "New blog pending approval",
          entityType: "blog",
          entityId: post.id
        });
        await sendAdminAlert({
          type: "blog",
          title: post.title,
          entityId: post.id
        });
      }
      res.status(201).json(post);
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to create blog post" });
    }
  });

  app.patch("/api/admin/blogs/:id", requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const oldBlog = await storage.getBlog(id);
      if (oldBlog) {
        await storage.createVersion("blog", id, oldBlog, (req.user as any).id);
      }
      const post = await storage.updateBlog(id, req.body);
      await storage.createAuditLog({
        userId: (req.user as any).id,
        action: "edit",
        entityType: "blog",
        entityId: id
      });
      if ((req.user as any).role === "sub") {
        await storage.createNotification({
          message: "Blog post updated — approval needed",
          entityType: "blog",
          entityId: id
        });
        const currentBlog = await storage.getBlog(id);
        if (currentBlog && !currentBlog.approved) {
          await sendAdminAlert({
            type: "blog",
            title: currentBlog.title,
            entityId: id
          });
        }
      }
      res.json(post);
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to update blog post" });
    }
  });

  app.put("/api/admin/blogs/:id/approve", requireSuper, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const post = await storage.updateBlog(id, { approved: true });
      await storage.createAuditLog({
        userId: (req.user as any).id,
        action: "approve",
        entityType: "blog",
        entityId: id
      });
      res.json(post);
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to approve blog post" });
    }
  });

  app.delete("/api/admin/blogs/:id", requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.softDeleteBlog(id);
      await storage.createAuditLog({
        userId: (req.user as any).id,
        action: "soft_delete",
        entityType: "blog",
        entityId: id
      });
      res.status(204).end();
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to delete blog post" });
    }
  });

  app.put("/api/admin/blogs/:id/restore", requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const blog = await storage.restoreBlog(id);
      await storage.createAuditLog({
        userId: (req.user as any).id,
        action: "restore",
        entityType: "blog",
        entityId: id
      });
      res.json(blog);
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to restore blog post" });
    }
  });

  app.delete("/api/admin/blogs/:id/permanent", requireSuper, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.permanentDeleteBlog(id);
      await storage.createAuditLog({
        userId: (req.user as any).id,
        action: "permanent_delete",
        entityType: "blog",
        entityId: id
      });
      res.status(204).end();
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to permanently delete blog post" });
    }
  });

  app.get("/api/admin/audit", requireSuper, async (_req, res) => {
    const logs = await storage.getAuditLogs();
    res.json(logs);
  });

  app.get("/api/admin/notifications", requireSuper, async (_req, res) => {
    const notifications = await storage.getNotifications();
    res.json(notifications);
  });

  app.put("/api/admin/notifications/:id/read", requireSuper, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.markNotificationRead(id);
      res.status(204).end();
    } catch (err: any) {
      res.status(400).json({ message: "Failed to mark notification as read" });
    }
  });

  app.post("/api/admin/users", requireSuper, async (req, res) => {
    try {
      const input = insertUserSchema.parse(req.body);
      const hashedPassword = await bcrypt.hash(req.body.password, 10);
      const user = await storage.createUser({
        ...input,
        passwordHash: hashedPassword,
        role: "sub"
      });
      res.status(201).json({ id: user.id, username: user.username, role: user.role });
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to create user" });
    }
  });

  app.post("/api/admin/create-subadmin", requireSuper, async (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }

      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await storage.createUser({
        username,
        passwordHash: hashedPassword,
        role: "sub"
      });

      res.status(201).json({ 
        id: user.id, 
        username: user.username, 
        role: user.role 
      });
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to create sub-admin" });
    }
  });

  // Content Versions
  app.get("/api/admin/versions/:type/:id", requireAdmin, async (req, res) => {
    try {
      const entityType = req.params.type;
      const entityId = parseInt(req.params.id);
      const versions = await storage.getVersions(entityType, entityId);
      res.json(versions);
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to get versions" });
    }
  });

  app.post("/api/admin/listings/:id/rollback/:versionId", requireSuper, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const versionId = parseInt(req.params.versionId);
      const version = await storage.getVersion(versionId);
      if (!version || version.entityType !== "listing" || version.entityId !== id) {
        return res.status(404).json({ message: "Version not found" });
      }
      const oldListing = await storage.getListing(id);
      if (oldListing) {
        await storage.createVersion("listing", id, oldListing, (req.user as any).id);
      }
      const data = version.data as any;
      const { id: _id, createdAt: _createdAt, ...updateData } = data;
      const listing = await storage.updateListing(id, updateData);
      await storage.createAuditLog({
        userId: (req.user as any).id,
        action: "rollback",
        entityType: "listing",
        entityId: id
      });
      res.json(listing);
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to rollback listing" });
    }
  });

  app.post("/api/admin/blogs/:id/rollback/:versionId", requireSuper, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const versionId = parseInt(req.params.versionId);
      const version = await storage.getVersion(versionId);
      if (!version || version.entityType !== "blog" || version.entityId !== id) {
        return res.status(404).json({ message: "Version not found" });
      }
      const oldBlog = await storage.getBlog(id);
      if (oldBlog) {
        await storage.createVersion("blog", id, oldBlog, (req.user as any).id);
      }
      const data = version.data as any;
      const { id: _id, createdAt: _createdAt, ...updateData } = data;
      const blog = await storage.updateBlog(id, updateData);
      await storage.createAuditLog({
        userId: (req.user as any).id,
        action: "rollback",
        entityType: "blog",
        entityId: id
      });
      res.json(blog);
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to rollback blog" });
    }
  });

  // Admin Leads CRUD
  app.get("/api/admin/leads", requireAdmin, async (_req, res) => {
    const allLeads = await storage.getLeads();
    res.json(allLeads);
  });

  app.delete("/api/admin/leads/:id", requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteLead(id);
      res.status(204).end();
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to delete lead" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
