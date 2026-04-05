import { eq } from "drizzle-orm";
import { type NodePgDatabase } from "drizzle-orm/node-postgres";
import { subDays, addDays, addWeeks, addMonths, format } from "date-fns";
import { tradeCategories, homes, tasks } from "./schema";
import { user } from "./auth-schema";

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

const HOME_ID = "550e8400-e29b-41d4-a716-446655440000";

export async function seed(db: NodePgDatabase<Record<string, unknown>>) {
  // 1. Trade categories (existing)
  console.log("Seeding trade categories...");
  const rows = TRADE_CATEGORIES.map((name) => ({ name }));
  await db.insert(tradeCategories).values(rows).onConflictDoNothing();
  console.log(`Seeded ${TRADE_CATEGORIES.length} trade categories.`);

  // 2. Demo user via Better Auth
  console.log("Seeding demo user...");
  const [existingUser] = await db
    .select()
    .from(user)
    .where(eq(user.email, "demo@homey.local"));

  if (!existingUser) {
    const { auth } = await import("../auth");
    await auth.api.signUpEmail({
      body: {
        name: "Demo User",
        email: "demo@homey.local",
        password: "password123",
      },
    });
  }

  const [demoUser] = await db
    .select()
    .from(user)
    .where(eq(user.email, "demo@homey.local"));
  console.log(`Demo user ready: ${demoUser.id}`);

  // 3. Home
  console.log("Seeding home...");
  await db
    .insert(homes)
    .values({
      id: HOME_ID,
      userId: demoUser.id,
      name: "Our Home",
      type: "house",
    })
    .onConflictDoNothing();
  console.log("Home seeded.");

  // 4. Tasks
  console.log("Seeding tasks...");
  const today = new Date();
  const fmt = (d: Date) => format(d, "yyyy-MM-dd");

  const taskData = [
    {
      id: "a0000000-0000-0000-0000-000000000001",
      homeId: HOME_ID,
      name: "Replace HVAC filter",
      frequency: "Monthly",
      nextDue: fmt(subDays(today, 5)),
      completedAt: null,
    },
    {
      id: "a0000000-0000-0000-0000-000000000002",
      homeId: HOME_ID,
      name: "Clean kitchen exhaust fan",
      frequency: "Quarterly",
      nextDue: fmt(subDays(today, 10)),
      completedAt: null,
    },
    {
      id: "a0000000-0000-0000-0000-000000000003",
      homeId: HOME_ID,
      name: "Check smoke detector batteries",
      frequency: "Every 6 months",
      nextDue: fmt(today),
      completedAt: null,
    },
    {
      id: "a0000000-0000-0000-0000-000000000004",
      homeId: HOME_ID,
      name: "Test water shutoff valves",
      frequency: "Yearly",
      nextDue: fmt(today),
      completedAt: null,
    },
    {
      id: "a0000000-0000-0000-0000-000000000005",
      homeId: HOME_ID,
      name: "Inspect roof for damage",
      frequency: "Yearly",
      nextDue: fmt(addWeeks(today, 2)),
      completedAt: null,
    },
    {
      id: "a0000000-0000-0000-0000-000000000006",
      homeId: HOME_ID,
      name: "Flush water heater",
      frequency: "Yearly",
      nextDue: fmt(addMonths(today, 1)),
      completedAt: null,
    },
    {
      id: "a0000000-0000-0000-0000-000000000007",
      homeId: HOME_ID,
      name: "Reseal deck wood",
      frequency: null,
      nextDue: null,
      completedAt: null,
    },
    {
      id: "a0000000-0000-0000-0000-000000000008",
      homeId: HOME_ID,
      name: "Service garage door opener",
      frequency: "Yearly",
      nextDue: fmt(subDays(today, 3)),
      completedAt: subDays(today, 1),
    },
    {
      id: "a0000000-0000-0000-0000-000000000009",
      homeId: HOME_ID,
      name: "Deep clean carpets",
      frequency: "Every 6 months",
      nextDue: fmt(subDays(today, 7)),
      completedAt: subDays(today, 2),
    },
  ];

  await db.insert(tasks).values(taskData).onConflictDoNothing();
  console.log(`Seeded ${taskData.length} tasks.`);
}
