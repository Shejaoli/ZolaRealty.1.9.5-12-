import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // Listings Routes
  app.get(api.listings.list.path, async (req, res) => {
    const listings = await storage.getListings();
    res.json(listings);
  });

  app.get(api.listings.get.path, async (req, res) => {
    const listing = await storage.getListing(Number(req.params.id));
    if (!listing) return res.status(404).json({ message: "Listing not found" });
    res.json(listing);
  });

  app.post(api.listings.create.path, async (req, res) => {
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

  app.put(api.listings.update.path, async (req, res) => {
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

  app.delete(api.listings.delete.path, async (req, res) => {
    await storage.deleteListing(Number(req.params.id));
    res.status(204).send();
  });

  // Contacts Routes
  app.post(api.contacts.create.path, async (req, res) => {
    try {
      const input = api.contacts.create.input.parse(req.body);
      const contact = await storage.createContact(input);
      
      // Send email if SENDGRID_API_KEY is present
      if (process.env.SENDGRID_API_KEY) {
        // Simple stub for email sending - in production use a proper mailer
        console.log(`Sending email to ${contact.email} via SendGrid`);
      }
      
      res.status(201).json(contact);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.get(api.contacts.list.path, async (req, res) => {
    // In real app, protect this route with isAdmin check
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

  // Seed Data
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const listings = await storage.getListings();
  
  // Update existing listings to use new image paths if they match titles
  // This ensures fixed images for the demo content
  for (const listing of listings) {
    if (listing.title === "Prime Industrial Warehouse in Masoro") {
      await storage.updateListing(listing.id, { 
        images: ["/images/properties/industrial-warehouse.jpg"] 
      });
    } else if (listing.title === "Commercial Office Space in CBD") {
      await storage.updateListing(listing.id, { 
        images: ["/images/properties/commercial-office.jpg"] 
      });
    } else if (listing.title === "Luxury Residential Complex") {
      await storage.updateListing(listing.id, { 
        images: ["/images/properties/residential-luxury.jpg"] 
      });
    }
  }

  if (listings.length === 0) {
    await storage.createListing({
      title: "Prime Industrial Warehouse in Masoro",
      description: "Modern 2000sqm warehouse facility with high ceilings and loading docks.",
      type: "Industrial",
      location: "Masoro, Kigali",
      price: "$12/sqm",
      size: "2000 sqm",
      images: ["/images/properties/industrial-warehouse.jpg"],
      features: ["High Ceilings", "Loading Docks", "Security", "Parking"],
      isFeatured: true,
      status: "available"
    });
    await storage.createListing({
      title: "Commercial Office Space in CBD",
      description: "A-grade office space in the heart of Kigali with panoramic views.",
      type: "Commercial",
      location: "CBD, Kigali",
      price: "$25/sqm",
      size: "500 sqm",
      images: ["/images/properties/commercial-office.jpg"],
      features: ["AC", "Elevator", "Generator", "Fiber Internet"],
      isFeatured: true,
      status: "available"
    });
    await storage.createListing({
      title: "Luxury Residential Complex",
      description: "Modern apartment complex with pool and gym amenities.",
      type: "Residential",
      location: "Kaciru, Kigali",
      price: "$150,000",
      size: "3 Bedroom",
      images: ["/images/properties/residential-luxury.jpg"],
      features: ["Pool", "Gym", "Garden", "Security"],
      isFeatured: false,
      status: "sold"
    });
  }

  const posts = await storage.getPosts();
  if (posts.length === 0) {
    await storage.createPost({
      title: "Assets vs Liabilities: Real Estate as Wealth",
      slug: "assets-vs-liabilities",
      content: "Understanding the difference between assets and liabilities is crucial for wealth building. Real estate acts as a powerful asset...",
      image: "@assets/liabilities-assets.jpg",
      summary: "Learn how real estate investment can transform your portfolio.",
      published: true
    });
  }
}
