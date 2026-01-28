import {
  listings, blogs, leads, users, notifications, contentVersions, media,
  type Listing, type InsertListing,
  type Blog, type InsertBlog,
  type Lead, type InsertLead,
  type User, type InsertUser,
  type ContentVersion, type Media,
  auditLogs, type Blog as BlogType, type Listing as ListingType
} from "@shared/schema";
import { db } from "./db";
import { desc, eq, and } from "drizzle-orm";
import fs from "fs/promises";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");

async function ensureDataDir() {
  try {
    await fs.access(DATA_DIR);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }
}

async function writeToFile(filename: string, data: any) {
  await ensureDataDir();
  await fs.writeFile(path.join(DATA_DIR, filename), JSON.stringify(data, null, 2));
}

async function readFromFile(filename: string) {
  try {
    const content = await fs.readFile(path.join(DATA_DIR, filename), "utf-8");
    return JSON.parse(content);
  } catch {
    return [];
  }
}

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Listings
  getApprovedListings(): Promise<ListingType[]>;
  getPendingListings(): Promise<ListingType[]>;
  getListings(): Promise<ListingType[]>;
  getDeletedListings(): Promise<ListingType[]>;
  getListing(id: number): Promise<ListingType | undefined>;
  createListing(listing: InsertListing): Promise<ListingType>;
  updateListing(id: number, listing: Partial<InsertListing>): Promise<ListingType>;
  softDeleteListing(id: number): Promise<void>;
  restoreListing(id: number): Promise<ListingType>;
  permanentDeleteListing(id: number): Promise<void>;

  // Blogs
  getApprovedBlogs(): Promise<BlogType[]>;
  getPendingBlogs(): Promise<BlogType[]>;
  getBlogs(): Promise<BlogType[]>;
  getDeletedBlogs(): Promise<BlogType[]>;
  getBlogBySlug(slug: string): Promise<BlogType | undefined>;
  getBlog(id: number): Promise<BlogType | undefined>;
  createBlog(blog: InsertBlog): Promise<BlogType>;
  updateBlog(id: number, blog: Partial<InsertBlog>): Promise<BlogType>;
  softDeleteBlog(id: number): Promise<void>;
  restoreBlog(id: number): Promise<BlogType>;
  permanentDeleteBlog(id: number): Promise<void>;

  // Leads
  createLead(lead: InsertLead): Promise<Lead>;
  getLeads(): Promise<Lead[]>;
  getLead(id: number): Promise<Lead | undefined>;
  updateLead(id: number, lead: Partial<InsertLead>): Promise<Lead>;
  deleteLead(id: number): Promise<void>;

  // Audit Logs
  createAuditLog(log: { userId: number, action: string, entityType: string, entityId: number }): Promise<void>;
  getAuditLogs(): Promise<any[]>;

  // Notifications
  createNotification(notif: { message: string, entityType: string, entityId: number }): Promise<void>;
  getNotifications(): Promise<any[]>;
  markNotificationRead(id: number): Promise<void>;

  // Content Versions
  createVersion(entityType: string, entityId: number, data: any, editedBy: number): Promise<void>;
  getVersions(entityType: string, entityId: number): Promise<ContentVersion[]>;
  getVersion(id: number): Promise<ContentVersion | undefined>;

  // Media
  getMedia(entityType: string, entityId: number): Promise<Media[]>;
  createMedia(media: Omit<Media, "id" | "createdAt" | "deleted">): Promise<Media>;
  deleteMedia(id: number): Promise<void>;
  updateMediaOrder(id: number, sortOrder: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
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
    return await db.select().from(listings).where(eq(listings.deleted, false));
  }

  async getApprovedListings(): Promise<Listing[]> {
    return await db.select().from(listings).where(and(eq(listings.approved, true), eq(listings.deleted, false)));
  }

  async getPendingListings(): Promise<Listing[]> {
    return await db.select().from(listings).where(and(eq(listings.approved, false), eq(listings.deleted, false)));
  }

  async getDeletedListings(): Promise<Listing[]> {
    return await db.select().from(listings).where(eq(listings.deleted, true));
  }

  async getListing(id: number): Promise<Listing | undefined> {
    const [listing] = await db.select().from(listings).where(eq(listings.id, id));
    return listing;
  }

  async createListing(insertListing: InsertListing): Promise<Listing> {
    const [listing] = await db.insert(listings).values(insertListing as any).returning();
    
    // Persist to JSON for cloning/remixing
    const allListings = await db.select().from(listings);
    await writeToFile("listings.json", allListings);
    
    return listing;
  }

  async updateListing(id: number, updates: Partial<InsertListing>): Promise<Listing> {
    const [listing] = await db
      .update(listings)
      .set(updates as any)
      .where(eq(listings.id, id))
      .returning();
    if (!listing) throw new Error("Listing not found");
    
    // Persist to JSON
    const allListings = await db.select().from(listings);
    await writeToFile("listings.json", allListings);
    
    return listing;
  }

  async softDeleteListing(id: number): Promise<void> {
    await db.update(listings).set({ deleted: true }).where(eq(listings.id, id));
  }

  async restoreListing(id: number): Promise<Listing> {
    const [listing] = await db
      .update(listings)
      .set({ deleted: false })
      .where(eq(listings.id, id))
      .returning();
    if (!listing) throw new Error("Listing not found");
    return listing;
  }

  async permanentDeleteListing(id: number): Promise<void> {
    await db.delete(listings).where(eq(listings.id, id));
  }

  // Blogs
  async getBlogs(): Promise<Blog[]> {
    return await db.select().from(blogs).where(eq(blogs.deleted, false));
  }

  async getApprovedBlogs(): Promise<Blog[]> {
    return await db.select().from(blogs).where(and(eq(blogs.approved, true), eq(blogs.deleted, false)));
  }

  async getPendingBlogs(): Promise<Blog[]> {
    return await db.select().from(blogs).where(and(eq(blogs.approved, false), eq(blogs.deleted, false)));
  }

  async getDeletedBlogs(): Promise<Blog[]> {
    return await db.select().from(blogs).where(eq(blogs.deleted, true));
  }

  async getBlogBySlug(slug: string): Promise<Blog | undefined> {
    const [blog] = await db.select().from(blogs).where(and(eq(blogs.slug, slug), eq(blogs.deleted, false)));
    return blog;
  }

  async getBlog(id: number): Promise<Blog | undefined> {
    const [blog] = await db.select().from(blogs).where(eq(blogs.id, id));
    return blog;
  }

  async createBlog(insertBlog: InsertBlog): Promise<Blog> {
    const [blog] = await db.insert(blogs).values(insertBlog as any).returning();
    
    // Persist to JSON
    const allBlogs = await db.select().from(blogs);
    await writeToFile("blogs.json", allBlogs);
    
    return blog;
  }

  async updateBlog(id: number, updates: Partial<InsertBlog>): Promise<Blog> {
    const [blog] = await db
      .update(blogs)
      .set(updates)
      .where(eq(blogs.id, id))
      .returning();
    if (!blog) throw new Error("Blog not found");
    
    // Persist to JSON
    const allBlogs = await db.select().from(blogs);
    await writeToFile("blogs.json", allBlogs);
    
    return blog;
  }

  async softDeleteBlog(id: number): Promise<void> {
    await db.update(blogs).set({ deleted: true }).where(eq(blogs.id, id));
  }

  async restoreBlog(id: number): Promise<Blog> {
    const [blog] = await db
      .update(blogs)
      .set({ deleted: false })
      .where(eq(blogs.id, id))
      .returning();
    if (!blog) throw new Error("Blog not found");
    return blog;
  }

  async permanentDeleteBlog(id: number): Promise<void> {
    await db.delete(blogs).where(eq(blogs.id, id));
  }

  // Leads
  async createLead(insertLead: InsertLead): Promise<Lead> {
    const [lead] = await db.insert(leads).values(insertLead).returning();
    return lead;
  }

  async getLeads(): Promise<Lead[]> {
    return await db.select().from(leads).orderBy(desc(leads.createdAt));
  }

  async getLead(id: number): Promise<Lead | undefined> {
    const [lead] = await db.select().from(leads).where(eq(leads.id, id));
    return lead;
  }

  async updateLead(id: number, updates: Partial<InsertLead>): Promise<Lead> {
    const [lead] = await db
      .update(leads)
      .set(updates)
      .where(eq(leads.id, id))
      .returning();
    if (!lead) throw new Error("Lead not found");
    return lead;
  }

  async deleteLead(id: number): Promise<void> {
    await db.delete(leads).where(eq(leads.id, id));
  }

  // Audit Logs
  async createAuditLog(log: { userId: number, action: string, entityType: string, entityId: number }): Promise<void> {
    await db.insert(auditLogs).values(log);
  }

  async getAuditLogs(): Promise<any[]> {
    return await db.select({
      id: auditLogs.id,
      userId: auditLogs.userId,
      username: users.username,
      action: auditLogs.action,
      entityType: auditLogs.entityType,
      entityId: auditLogs.entityId,
      timestamp: auditLogs.timestamp
    })
    .from(auditLogs)
    .leftJoin(users, eq(auditLogs.userId, users.id))
    .orderBy(desc(auditLogs.timestamp));
  }

  // Notifications
  async createNotification(notif: { message: string, entityType: string, entityId: number }): Promise<void> {
    await db.insert(notifications).values(notif);
  }

  async getNotifications(): Promise<any[]> {
    return await db.select()
      .from(notifications)
      .where(eq(notifications.isRead, false))
      .orderBy(desc(notifications.createdAt));
  }

  async markNotificationRead(id: number): Promise<void> {
    await db.update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id));
  }

  // Content Versions
  async createVersion(entityType: string, entityId: number, data: any, editedBy: number): Promise<void> {
    await db.insert(contentVersions).values({
      entityType,
      entityId,
      data,
      editedBy
    });
  }

  async getVersions(entityType: string, entityId: number): Promise<ContentVersion[]> {
    return await db.select({
      id: contentVersions.id,
      entityType: contentVersions.entityType,
      entityId: contentVersions.entityId,
      data: contentVersions.data,
      editedBy: contentVersions.editedBy,
      createdAt: contentVersions.createdAt,
      username: users.username
    })
    .from(contentVersions)
    .leftJoin(users, eq(contentVersions.editedBy, users.id))
    .where(and(eq(contentVersions.entityType, entityType), eq(contentVersions.entityId, entityId)))
    .orderBy(desc(contentVersions.createdAt)) as any;
  }

  async getVersion(id: number): Promise<ContentVersion | undefined> {
    const [version] = await db.select().from(contentVersions).where(eq(contentVersions.id, id));
    return version;
  }

  // Media
  async getMedia(entityType: string, entityId: number): Promise<Media[]> {
    return await db.select()
      .from(media)
      .where(and(
        eq(media.entityType, entityType),
        eq(media.entityId, entityId),
        eq(media.deleted, false)
      ))
      .orderBy(media.sortOrder);
  }

  async createMedia(insertMedia: Omit<Media, "id" | "createdAt" | "deleted">): Promise<Media> {
    const [item] = await db.insert(media).values(insertMedia).returning();
    return item;
  }

  async deleteMedia(id: number): Promise<void> {
    await db.update(media).set({ deleted: true }).where(eq(media.id, id));
  }

  async updateMediaOrder(id: number, sortOrder: number): Promise<void> {
    await db.update(media).set({ sortOrder }).where(eq(media.id, id));
  }
}

export const storage = new DatabaseStorage();
