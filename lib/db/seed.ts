import { type NodePgDatabase } from "drizzle-orm/node-postgres";
import { tradeCategories } from "./schema";

const TRADE_CATEGORIES = [
  "Electrician",
  "Plumber",
  "HVAC Technician",
  "Carpenter",
  "Painter",
  "Roofer",
  "Landscaper",
  "Pest Control",
  "General Contractor",
  "Locksmith",
  "Appliance Repair",
  "Cleaning Service",
  "Window & Glass",
  "Flooring",
  "Tiler",
  "Other",
];

export async function seed(db: NodePgDatabase<Record<string, unknown>>) {
  console.log("Seeding trade categories...");
  const rows = TRADE_CATEGORIES.map((name) => ({ name }));
  await db.insert(tradeCategories).values(rows).onConflictDoNothing();
  console.log(`Seeded ${TRADE_CATEGORIES.length} trade categories.`);
}
