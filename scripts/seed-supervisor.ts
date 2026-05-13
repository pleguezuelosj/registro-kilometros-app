import bcrypt from "bcrypt";
import { getDb } from "../server/db";
import { auth, users } from "../drizzle/schema";
import { eq } from "drizzle-orm";

async function seedSupervisor() {
  try {
    const db = await getDb();
    if (!db) {
      console.error("Database not available");
      process.exit(1);
    }

    console.log("Creating supervisor user...");

    // Hash password
    const passwordHash = await bcrypt.hash("123456", 10);

    // Create user
    await db.insert(users).values({
      name: "Supervisor",
      email: "supervisor@app.com",
      role: "supervisor",
      loginMethod: "username",
    });

    console.log("User created, getting ID...");

    // Get the created user
    const createdUsers = await db
      .select()
      .from(users)
      .where(eq(users.email, "supervisor@app.com"));

    if (createdUsers.length === 0) {
      console.error("Failed to create user");
      process.exit(1);
    }

    const userId = createdUsers[0].id;
    console.log("User ID:", userId);

    // Create auth record
    await db.insert(auth).values({
      userId,
      username: "supervisor",
      passwordHash,
    });

    console.log("✓ Supervisor user created successfully!");
    console.log("Username: supervisor");
    console.log("Password: 123456");
    process.exit(0);
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
}

seedSupervisor();
