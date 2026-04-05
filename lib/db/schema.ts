export * from "./auth-schema";

import { pgTable, uuid, varchar, text, timestamp, date, pgEnum } from "drizzle-orm/pg-core";
import { user } from "./auth-schema";

export const homeTypeEnum = pgEnum("home_type", ["house", "apartment", "condo", "other"]);

export const homes = pgTable("homes", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 100 }).notNull(),
  address: varchar("address", { length: 300 }),
  type: homeTypeEnum("type").notNull().default("house"),
  lastUsedAt: timestamp("last_used_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Home = typeof homes.$inferSelect;
export type NewHome = typeof homes.$inferInsert;

export const tradeCategories = pgTable("trade_categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const tasks = pgTable("tasks", {
  id: uuid("id").defaultRandom().primaryKey(),
  homeId: uuid("home_id")
    .notNull()
    .references(() => homes.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 200 }).notNull(),
  notes: text("notes"),
  frequency: varchar("frequency", { length: 50 }),
  nextDue: date("next_due"),
  completedAt: timestamp("completed_at", { mode: "date" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;
