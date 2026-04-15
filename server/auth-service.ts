import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { getDb } from "./db";
import { auth, users } from "../drizzle/schema";
import { eq } from "drizzle-orm";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";
const SALT_ROUNDS = 10;

export interface AuthPayload {
  userId: number;
  username: string;
  role: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(payload: AuthPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): AuthPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthPayload;
    return decoded;
  } catch {
    return null;
  }
}

export async function createUser(
  username: string,
  password: string,
  name: string,
  email: string,
  role: "user" | "admin" | "supervisor" = "user"
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Check if user already exists
  const existingAuth = await db
    .select()
    .from(auth)
    .where(eq(auth.username, username))
    .limit(1);

  if (existingAuth.length > 0) {
    throw new Error("Username already exists");
  }

  // Create user
  await db.insert(users).values({
    name,
    email,
    role,
    loginMethod: "username",
    openId: undefined,
  });

  // Get the created user
  const createdUsers = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (createdUsers.length === 0) {
    throw new Error("Failed to create user");
  }

  const userId = createdUsers[0].id;

  // Hash password and create auth record
  const passwordHash = await hashPassword(password);
  await db.insert(auth).values({
    userId,
    username,
    passwordHash,
  });

  return { userId, username, role };
}

export async function loginUser(username: string, password: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Find auth record
  const authRecords = await db
    .select()
    .from(auth)
    .where(eq(auth.username, username))
    .limit(1);

  if (authRecords.length === 0) {
    throw new Error("Invalid username or password");
  }

  const authRecord = authRecords[0];

  // Verify password
  const isValid = await verifyPassword(password, authRecord.passwordHash);
  if (!isValid) {
    throw new Error("Invalid username or password");
  }

  // Get user details
  const userRecords = await db
    .select()
    .from(users)
    .where(eq(users.id, authRecord.userId))
    .limit(1);

  if (userRecords.length === 0) {
    throw new Error("User not found");
  }

  const user = userRecords[0];

  // Generate token
  const token = generateToken({
    userId: user.id,
    username,
    role: user.role,
  });

  return {
    token,
    user: {
      id: user.id,
      username,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

export async function changePassword(userId: number, oldPassword: string, newPassword: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Find auth record
  const authRecords = await db
    .select()
    .from(auth)
    .where(eq(auth.userId, userId))
    .limit(1);

  if (authRecords.length === 0) {
    throw new Error("Auth record not found");
  }

  const authRecord = authRecords[0];

  // Verify old password
  const isValid = await verifyPassword(oldPassword, authRecord.passwordHash);
  if (!isValid) {
    throw new Error("Invalid password");
  }

  // Hash new password
  const newPasswordHash = await hashPassword(newPassword);

  // Update auth record
  await db
    .update(auth)
    .set({ passwordHash: newPasswordHash })
    .where(eq(auth.userId, userId));

  return { success: true };
}
