import {
  type Listing, type InsertListing,
  type Contact, type InsertContact,
  type Post, type InsertPost
} from "@shared/schema";

const STATIC_LISTINGS: Listing[] = [
  {
    id: 1,
    title: "Premium Industrial Warehouse",
    description: "State-of-the-art warehouse in Kigali's Special Economic Zone. High ceilings, loading docks, and 24/7 security.",
    type: "industrial",
    price: "Contact for Pricing",
    location: "Kigali Free Zone",
    status: "Available",
    size: "5000 sqm",
    images: ["/images/properties/industrial.jpg"],
    features: ["Loading Docks", "High Ceilings", "24/7 Security", "Fire Sprinklers"],
    isFeatured: true,
    createdAt: new Date()
  },
  {
    id: 2,
    title: "Modern Corporate Office Suite",
    description: "Central business district office space with panoramic views, fiber optic internet, and ample parking.",
    type: "commercial",
    price: "$2,500/month",
    location: "Nyarugenge, Kigali",
    status: "Available",
    size: "200 sqm",
    images: ["/images/properties/commercial.jpg"],
    features: ["City View", "High-speed Internet", "Parking", "Elevator"],
    isFeatured: true,
    createdAt: new Date()
  },
  {
    id: 3,
    title: "Strategic Land Development Plot",
    description: "Prime land parcel ready for mixed-use development. Excellent road access and utilities already connected.",
    type: "industrial",
    price: "$150,000",
    location: "Gasabo, Kigali",
    status: "Available",
    size: "1 Hectare",
    images: ["/images/properties/residential.jpg"],
    features: ["Road Access", "Water Connection", "Power Supply", "Zoned Mixed-Use"],
    isFeatured: true,
    createdAt: new Date()
  }
];

export interface IStorage {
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
}

export class StaticStorage implements IStorage {
  async getListings(): Promise<Listing[]> {
    return STATIC_LISTINGS;
  }

  async getListing(id: number): Promise<Listing | undefined> {
    return STATIC_LISTINGS.find(l => l.id === id);
  }

  async createListing(insertListing: InsertListing): Promise<Listing> {
    throw new Error("Write operations disabled in static mode");
  }

  async updateListing(id: number, updates: Partial<InsertListing>): Promise<Listing> {
    throw new Error("Write operations disabled in static mode");
  }

  async deleteListing(id: number): Promise<void> {
    throw new Error("Write operations disabled in static mode");
  }

  async createContact(insertContact: InsertContact): Promise<Contact> {
    // In static mode, we just return the contact as if it was saved
    return { ...insertContact, id: 1, createdAt: new Date() } as Contact;
  }

  async getContacts(): Promise<Contact[]> {
    return [];
  }

  async getPosts(): Promise<Post[]> {
    return [];
  }

  async getPostBySlug(slug: string): Promise<Post | undefined> {
    return undefined;
  }

  async createPost(insertPost: InsertPost): Promise<Post> {
    throw new Error("Write operations disabled in static mode");
  }
}

export const storage = new StaticStorage();
