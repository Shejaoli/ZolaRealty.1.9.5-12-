import {
  users, listings, contacts, posts,
  type User, type InsertUser,
  type Listing, type InsertListing,
  type Contact, type InsertContact,
  type Post, type InsertPost
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";
import fs from "fs/promises";
import path from "path";

const PostgresSessionStore = connectPg(session);

const BACKUP_DIR = "backups";

async function ensureDir(dir: string) {
  try {
    await fs.access(dir);
  } catch {
    await fs.mkdir(dir, { recursive: true });
  }
}

async function backupFile(filename: string, data: any) {
  await ensureDir(BACKUP_DIR);
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupPath = path.join(BACKUP_DIR, `${filename}.${timestamp}.bak`);
  const tempPath = `${filename}.tmp`;

  try {
    // Write to temp file first for atomicity
    await fs.writeFile(tempPath, JSON.stringify(data, null, 2));
    
    // Create backup of current state if it exists
    try {
      await fs.copyFile(filename, backupPath);
      console.log(`[Backup] Created backup: ${backupPath}`);
    } catch (err) {
      // Ignore error if original file doesn't exist yet
    }

    // Atomically move temp file to original
    await fs.rename(tempPath, filename);
    console.log(`[Storage] Atomic write successful for: ${filename}`);
  } catch (err) {
    console.error(`[Storage] Write failed for ${filename}, attempting recovery...`, err);
    // If we have a backup, we could try to restore it if the main file is corrupt
    throw err;
  }
}

async function readWithRecovery<T>(filename: string, defaultValue: T): Promise<T> {
  try {
    const data = await fs.readFile(filename, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error(`[Storage] Error reading ${filename}, searching for latest backup...`);
    try {
      const files = await fs.readdir(BACKUP_DIR);
      const backups = files
        .filter(f => f.startsWith(path.basename(filename)) && f.endsWith(".bak"))
        .sort()
        .reverse();

      if (backups.length > 0) {
        const latestBackup = path.join(BACKUP_DIR, backups[0]);
        console.log(`[Storage] Restoring from backup: ${latestBackup}`);
        const backupData = await fs.readFile(latestBackup, "utf-8");
        const parsed = JSON.parse(backupData);
        // Restore the file
        await fs.writeFile(filename, backupData);
        return parsed;
      }
    } catch (backupErr) {
      console.error("[Storage] Backup recovery failed:", backupErr);
    }
    return defaultValue;
  }
}

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Listings
  getListings(): Promise<Listing[]>;
  getListing(id: number): Promise<Listing | undefined>;
  createListing(listing: InsertListing): Promise<Listing>;
  updateListing(id: number, listing: Partial<InsertListing>): Promise<Listing>;
  deleteListing(id: number): Promise<void>;

  // Contacts
  createContact(contact: InsertContact): Promise<Contact>;
  getContacts(): Promise<Contact[]>;

  // Posts
  getPosts(): Promise<Post[]>;
  getPostBySlug(slug: string): Promise<Post | undefined>;
  createPost(post: InsertPost): Promise<Post>;
  updatePost(id: number, post: Partial<InsertPost>): Promise<Post>;
  deletePost(id: number): Promise<void>;

  sessionStore: session.Store;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({
      pool,
      tableName: 'session',
      createTableIfMissing: false,
      errorLog: (err) => {
        if (err && err.code !== '42P07') {
          console.error("Session store error:", err);
        }
      }
    });
  }

  // Helper to sync database to JSON for backup purposes
  private async syncBackups() {
    const allListings = await this.getListings();
    const allPosts = await this.getPosts();
    await backupFile("listings.json", allListings);
    await backupFile("blogs.json", allPosts);
  }

  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Listings
  async getListings(): Promise<Listing[]> {
    return await db.select().from(listings);
  }

  async getListing(id: number): Promise<Listing | undefined> {
    const [listing] = await db.select().from(listings).where(eq(listings.id, id));
    return listing;
  }

  async createListing(insertListing: InsertListing): Promise<Listing> {
    const [listing] = await db.insert(listings).values(insertListing as any).returning();
    await this.syncBackups();
    return listing;
  }

  async updateListing(id: number, updates: Partial<InsertListing>): Promise<Listing> {
    const [listing] = await db
      .update(listings)
      .set(updates as any)
      .where(eq(listings.id, id))
      .returning();
    if (!listing) throw new Error("Listing not found");
    await this.syncBackups();
    return listing;
  }

  async deleteListing(id: number): Promise<void> {
    await db.delete(listings).where(eq(listings.id, id));
    await this.syncBackups();
  }

  // Contacts
  async createContact(insertContact: InsertContact): Promise<Contact> {
    const [contact] = await db.insert(contacts).values(insertContact).returning();
    return contact;
  }

  async getContacts(): Promise<Contact[]> {
    return await db.select().from(contacts);
  }

  // Posts
  async getPosts(): Promise<Post[]> {
    return await db.select().from(posts);
  }

  async getPostBySlug(slug: string): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.slug, slug));
    return post;
  }

  async createPost(insertPost: InsertPost): Promise<Post> {
    const [post] = await db.insert(posts).values(insertPost).returning();
    await this.syncBackups();
    return post;
  }

  async updatePost(id: number, updates: Partial<InsertPost>): Promise<Post> {
    const [post] = await db
      .update(posts)
      .set(updates)
      .where(eq(posts.id, id))
      .returning();
    if (!post) throw new Error("Post not found");
    await this.syncBackups();
    return post;
  }

  async deletePost(id: number): Promise<void> {
    await db.delete(posts).where(eq(posts.id, id));
    await this.syncBackups();
  }
}

export const storage = new DatabaseStorage();
