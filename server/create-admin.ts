import bcrypt from "bcryptjs";
import { db } from "./db";
import { users } from "@shared/schema";

async function createAdmin() {
  const username = "admin";
  const password = "admin123";
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    await db.insert(users).values({
      username,
      password: hashedPassword,
      role: "owner",
      isAdmin: true,
    }).onConflictDoNothing();
    console.log("Admin user created or already exists");
    process.exit(0);
  } catch (err) {
    console.error("Failed to create admin user:", err);
    process.exit(1);
  }
}

createAdmin();
