import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "supervisor"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

// Authentication table for username/password login
export const auth = mysqlTable("auth", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  username: varchar("username", { length: 100 }).notNull().unique(),
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Auth = typeof auth.$inferSelect;
export type InsertAuth = typeof auth.$inferInsert;

// Workers table
export const workers = mysqlTable("workers", {
  id: varchar("id", { length: 36 }).primaryKey(), // UUID
  userId: int("userId").notNull(), // Reference to users table
  nombre: varchar("nombre", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  telefono: varchar("telefono", { length: 20 }).notNull(),
  vehiculoId: varchar("vehiculoId", { length: 36 }), // Reference to vehicles table
  fechaRegistro: timestamp("fechaRegistro").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// Vehicles table
export const vehicles = mysqlTable("vehicles", {
  id: varchar("id", { length: 36 }).primaryKey(), // UUID
  marca: varchar("marca", { length: 100 }).notNull(),
  modelo: varchar("modelo", { length: 100 }).notNull(),
  matricula: varchar("matricula", { length: 20 }).notNull().unique(),
  kmIniciales: decimal("kmIniciales", { precision: 10, scale: 2 }).notNull(),
  trabajadorId: varchar("trabajadorId", { length: 36 }).notNull(), // Reference to workers table
  fechaAsignacion: timestamp("fechaAsignacion").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// Trips table
export const trips = mysqlTable("trips", {
  id: varchar("id", { length: 36 }).primaryKey(), // UUID
  trabajadorId: varchar("trabajadorId", { length: 36 }).notNull(), // Reference to workers table
  vehiculoId: varchar("vehiculoId", { length: 36 }).notNull(), // Reference to vehicles table
  fecha: timestamp("fecha").notNull(),
  kmInicial: decimal("kmInicial", { precision: 10, scale: 2 }).notNull(),
  kmFinal: decimal("kmFinal", { precision: 10, scale: 2 }).notNull(),
  origen: varchar("origen", { length: 255 }).notNull(),
  destino: varchar("destino", { length: 255 }).notNull(),
  notas: text("notas"),
  estado: mysqlEnum("estado", ["pendiente", "validado", "rechazado"])
    .default("pendiente")
    .notNull(),
  fechaRegistro: timestamp("fechaRegistro").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// Export types
export type Worker = typeof workers.$inferSelect;
export type Vehicle = typeof vehicles.$inferSelect;
export type Trip = typeof trips.$inferSelect;
export type InsertWorker = typeof workers.$inferInsert;
export type InsertVehicle = typeof vehicles.$inferInsert;
export type InsertTrip = typeof trips.$inferInsert;
