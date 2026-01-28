import { db } from "./db";
import { listings, blogs, users } from "@shared/schema";
import bcrypt from "bcryptjs";
import fs from "fs/promises";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");

async function readFromFile(filename: string) {
  try {
    const content = await fs.readFile(path.join(DATA_DIR, filename), "utf-8");
    return JSON.parse(content);
  } catch {
    return null;
  }
}

export async function seed() {
  const existingUsers = await db.select().from(users).limit(1);
  const existingListings = await db.select().from(listings).limit(1);
  const existingBlogs = await db.select().from(blogs).limit(1);

  if (existingUsers.length > 0 && existingListings.length > 0 && existingBlogs.length > 0) {
    console.log("Database already seeded. Skipping...");
    return;
  }

  console.log("Seeding database...");

  // 1. Create a Super Admin if not exists
  if (existingUsers.length === 0) {
    const hashedPassword = await bcrypt.hash("admin123", 10);
    await db.insert(users).values({
      username: "admin",
      passwordHash: hashedPassword,
      role: "super",
    }).onConflictDoNothing();
    console.log("Admin user created: admin / admin123");
  }

  // 2. Load and seed listings
  if (existingListings.length === 0) {
    const persistentListings = await readFromFile("listings.json");
    if (persistentListings && persistentListings.length > 0) {
      console.log("Restoring listings from JSON...");
      for (const listing of persistentListings) {
        const { id, createdAt, ...data } = listing;
        await db.insert(listings).values(data).onConflictDoNothing();
      }
    } else {
      console.log("Seeding sample listings...");
      const sampleListings = [
        {
          title: "Modern Commercial Office in Kigali",
          description: "Prime office space located in the heart of Kigali's business district. High-speed internet and 24/7 security.",
          price: 2500,
          category: "Commercial" as const,
          size: "150 sqm",
          image: "https://images.unsplash.com/photo-1497366216548-37526070297c",
          offerType: "rent" as const,
          rooms: 5,
          bedrooms: 0,
          bathrooms: 2,
          garages: 2,
          location: "Nyarugenge, Kigali",
          approved: true,
        },
        {
          title: "Industrial Warehouse in Masoro",
          description: "Large industrial warehouse with easy access to the main road. Perfect for logistics and storage.",
          price: 150000,
          category: "Industrial" as const,
          size: "1200 sqm",
          image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d",
          offerType: "buy" as const,
          rooms: 2,
          bedrooms: 0,
          bathrooms: 1,
          garages: 10,
          location: "Masoro, Kigali",
          approved: true,
        },
        {
          title: "Luxury Residential Villa",
          description: "Beautiful 5-bedroom villa with a private pool and panoramic views of the city.",
          price: 450000,
          category: "Residential" as const,
          size: "450 sqm",
          image: "https://images.unsplash.com/photo-1613490493576-7fde63acd811",
          offerType: "buy" as const,
          rooms: 8,
          bedrooms: 5,
          bathrooms: 4,
          garages: 3,
          location: "Kibagabaga, Kigali",
          approved: true,
        }
      ];
      for (const listing of sampleListings) {
        await db.insert(listings).values(listing).onConflictDoNothing();
      }
    }
  }

  // 3. Load and seed blogs
  if (existingBlogs.length === 0) {
    const persistentBlogs = await readFromFile("blogs.json");
    if (persistentBlogs && persistentBlogs.length > 0) {
      console.log("Restoring blogs from JSON...");
      for (const blog of persistentBlogs) {
        const { id, createdAt, ...data } = blog;
        await db.insert(blogs).values(data).onConflictDoNothing();
      }
    } else {
      console.log("Seeding sample blogs...");
      const sampleBlogs = [
        {
          title: "Real Estate Investment in Rwanda: 2026 Guide",
          slug: "real-estate-investment-rwanda-2026",
          content: "Rwanda's real estate market continues to show strong growth in 2026. This guide covers the key areas for investment and legal requirements for foreign investors.",
          image: "https://images.unsplash.com/photo-1460472178825-e5240623abe5",
          approved: true,
        },
        {
          title: "Why Industrial Property is Booming in Kigali",
          slug: "industrial-property-booming-kigali",
          content: "The expansion of the Kigali Special Economic Zone has led to a surge in demand for industrial warehouses and factory spaces.",
          image: "https://images.unsplash.com/photo-1504307651254-35680f356dfd",
          approved: true,
        }
      ];
      for (const blog of sampleBlogs) {
        await db.insert(blogs).values(blog).onConflictDoNothing();
      }
    }
  }

  console.log("Seeding completed successfully!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
