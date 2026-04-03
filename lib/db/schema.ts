export * from "./auth-schema";

import { pgTable, uuid, varchar, text, timestamp, pgEnum, date, integer } from "drizzle-orm/pg-core";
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

// Core domain tables

export const tasks = pgTable("tasks", {
  id: uuid("id").defaultRandom().primaryKey(),
  homeId: text("home_id")
    .notNull()
    .references(() => homes.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  recurrenceRule: text("recurrence_rule"), // rrule string like "FREQ=MONTHLY;INTERVAL=3"
  nextDue: date("next_due"), // computed next due date
  contractorId: uuid("contractor_id").references(() => contractors.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"), // for history tracking
});

export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;

export const taskReminders = pgTable("task_reminders", {
  id: uuid("id").defaultRandom().primaryKey(),
  taskId: uuid("task_id")
    .notNull()
    .references(() => tasks.id, { onDelete: "cascade" }),
  daysBefore: integer("days_before").notNull(), // negative for "X days before", 0 for "on the day"
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type TaskReminder = typeof taskReminders.$inferSelect;
export type NewTaskReminder = typeof taskReminders.$inferInsert;

export const contractors = pgTable("contractors", {
  id: uuid("id").defaultRandom().primaryKey(),
  homeId: text("home_id")
    .notNull()
    .references(() => homes.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  phone: text("phone"),
  email: text("email"),
  trade: varchar("trade", { length: 100 }).notNull(), // references tradeCategories.name
  vehicleNumber: text("vehicle_number"),
  nationalId: text("national_id"), // national ID or passport number
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Contractor = typeof contractors.$inferSelect;
export type NewContractor = typeof contractors.$inferInsert;

export const serviceRecords = pgTable("service_records", {
  id: uuid("id").defaultRandom().primaryKey(),
  homeId: text("home_id")
    .notNull()
    .references(() => homes.id, { onDelete: "cascade" }),
  taskId: uuid("task_id").references(() => tasks.id, { onDelete: "set null" }),
  contractorId: uuid("contractor_id").references(() => contractors.id, { onDelete: "set null" }),
  cost: text("cost"), // store as text to handle currency formatting
  date: date("date").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type ServiceRecord = typeof serviceRecords.$inferSelect;
export type NewServiceRecord = typeof serviceRecords.$inferInsert;
