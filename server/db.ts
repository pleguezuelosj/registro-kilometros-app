import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// TODO: add feature queries here as your schema grows.

import { workers, vehicles, trips, InsertWorker, InsertVehicle, InsertTrip, Worker, Vehicle, Trip } from "../drizzle/schema";
import { and, desc } from "drizzle-orm";

// Workers functions
export async function getWorkerById(id: string): Promise<Worker | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(workers).where(eq(workers.id, id));
  return result[0];
}

export async function getWorkersByUserId(userId: number): Promise<Worker[]> {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(workers).where(eq(workers.userId, userId));
}

export async function createWorker(data: InsertWorker): Promise<string> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(workers).values(data);
  return data.id;
}

export async function updateWorker(
  id: string,
  data: Partial<InsertWorker>
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(workers).set(data).where(eq(workers.id, id));
}

// Vehicles functions
export async function getVehicleById(id: string): Promise<Vehicle | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(vehicles).where(eq(vehicles.id, id));
  return result[0];
}

export async function getVehiclesByWorkerId(workerId: string): Promise<Vehicle[]> {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(vehicles).where(eq(vehicles.trabajadorId, workerId));
}

export async function createVehicle(data: InsertVehicle): Promise<string> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(vehicles).values(data);
  return data.id;
}

export async function updateVehicle(
  id: string,
  data: Partial<InsertVehicle>
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(vehicles).set(data).where(eq(vehicles.id, id));
}

// Trips functions
export async function getTripById(id: string): Promise<Trip | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(trips).where(eq(trips.id, id));
  return result[0];
}

export async function getTripsByWorkerId(workerId: string): Promise<Trip[]> {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(trips)
    .where(eq(trips.trabajadorId, workerId))
    .orderBy(desc(trips.fecha));
}

export async function getTripsByVehicleId(vehicleId: string): Promise<Trip[]> {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(trips)
    .where(eq(trips.vehiculoId, vehicleId))
    .orderBy(desc(trips.fecha));
}

export async function getPendingTrips(): Promise<Trip[]> {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(trips)
    .where(eq(trips.estado, "pendiente"))
    .orderBy(desc(trips.fecha));
}

export async function createTrip(data: InsertTrip): Promise<string> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(trips).values(data);
  return data.id;
}

export async function updateTripStatus(
  id: string,
  estado: "pendiente" | "validado" | "rechazado"
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(trips).set({ estado }).where(eq(trips.id, id));
}

export async function updateTrip(id: string, data: Partial<InsertTrip>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(trips).set(data).where(eq(trips.id, id));
}

export async function getAllTrips(): Promise<Trip[]> {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(trips).orderBy(desc(trips.fecha));
}

export async function getTripsByDateRange(
  startDate: Date,
  endDate: Date
): Promise<Trip[]> {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(trips)
    .where(
      and(
        // @ts-ignore - drizzle doesn't have proper date comparison types
        trips.fecha >= startDate,
        // @ts-ignore
        trips.fecha <= endDate
      )
    )
    .orderBy(desc(trips.fecha));
}
