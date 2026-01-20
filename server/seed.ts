import { db } from "./db";
import { users } from "@shared/schema";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("Seeding default admin...");
  
  const passwordHash = await bcrypt.hash("admin123zola", 10);
  
  try {
    await db.insert(users).values({
      username: "admin",
      passwordHash,
      role: "owner",
    }).onConflictDoNothing();
    
    console.log("Default admin seeded successfully.");
  } catch (error) {
    console.error("Error seeding admin:", error);
  }
}

seed().then(() => process.exit(0));
