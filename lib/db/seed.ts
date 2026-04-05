import { type NodePgDatabase } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";
import { subDays, addDays, addWeeks, addMonths } from "date-fns";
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

const DEMO_HOME_ID = "550e8400-e29b-41d4-a716-446655440000";

const TASK_IDS = {
  hvacFilter:         "a1b2c3d4-0001-4000-8000-000000000001",
  kitchenExhaust:     "a1b2c3d4-0002-4000-8000-000000000002",
  smokeDetector:      "a1b2c3d4-0003-4000-8000-000000000003",
  waterShutoff:       "a1b2c3d4-0004-4000-8000-000000000004",
  roofInspection:     "a1b2c3d4-0005-4000-8000-000000000005",
  waterHeater:        "a1b2c3d4-0006-4000-8000-000000000006",
  resealDeck:         "a1b2c3d4-0007-4000-8000-000000000007",
  garageDoor:         "a1b2c3d4-0008-4000-8000-000000000008",
  carpets:            "a1b2c3d4-0009-4000-8000-000000000009",
};

export async function seed(db: NodePgDatabase<Record<string, unknown>>) {
  // 1. Trade categories
  console.log("Seeding trade categories...");
  const rows = TRADE_CATEGORIES.map((name) => ({ name }));
  await db.insert(tradeCategories).values(rows).onConflictDoNothing();
  console.log(`Seeded ${TRADE_CATEGORIES.length} trade categories.`);

  // 2. Demo user (via Better Auth server-side API)
  console.log("Seeding demo user...");
  const { auth } = await import("../auth");

  const existingUsers = await db
    .select()
    .from(user)
    .where(eq(user.email, "demo@homey.local"));

  if (existingUsers.length === 0) {
    await auth.api.signUpEmail({
      body: {
        name: "Demo User",
        email: "demo@homey.local",
        password: "password123",
      },
    });
    console.log("Created demo user.");
  } else {
    console.log("Demo user already exists, skipping.");
  }

  const [demoUser] = await db
    .select()
    .from(user)
    .where(eq(user.email, "demo@homey.local"));

  // 3. Home
  console.log("Seeding demo home...");
  await db
    .insert(homes)
    .values({
      id: DEMO_HOME_ID,
      userId: demoUser.id,
      name: "Our Home",
      type: "house",
    })
    .onConflictDoNothing();
  console.log("Seeded demo home.");

  // 4. Tasks
  console.log("Seeding tasks...");
  const today = new Date();

  const toDateStr = (d: Date) => d.toISOString().split("T")[0];

  const taskRows = [
    {
      id: TASK_IDS.hvacFilter,
      homeId: DEMO_HOME_ID,
      name: "Replace HVAC filter",
      frequency: "Monthly",
      nextDue: toDateStr(subDays(today, 5)),
      completedAt: null,
    },
    {
      id: TASK_IDS.kitchenExhaust,
      homeId: DEMO_HOME_ID,
      name: "Clean kitchen exhaust fan",
      frequency: "Quarterly",
      nextDue: toDateStr(subDays(today, 10)),
      completedAt: null,
    },
    {
      id: TASK_IDS.smokeDetector,
      homeId: DEMO_HOME_ID,
      name: "Check smoke detector batteries",
      frequency: "Every 6 months",
      nextDue: toDateStr(today),
      completedAt: null,
    },
    {
      id: TASK_IDS.waterShutoff,
      homeId: DEMO_HOME_ID,
      name: "Test water shutoff valves",
      frequency: "Yearly",
      nextDue: toDateStr(today),
      completedAt: null,
    },
    {
      id: TASK_IDS.roofInspection,
      homeId: DEMO_HOME_ID,
      name: "Inspect roof for damage",
      frequency: "Yearly",
      nextDue: toDateStr(addWeeks(today, 2)),
      completedAt: null,
    },
    {
      id: TASK_IDS.waterHeater,
      homeId: DEMO_HOME_ID,
      name: "Flush water heater",
      frequency: "Yearly",
      nextDue: toDateStr(addMonths(today, 1)),
      completedAt: null,
    },
    {
      id: TASK_IDS.resealDeck,
      homeId: DEMO_HOME_ID,
      name: "Reseal deck wood",
      frequency: null,
      nextDue: null,
      completedAt: null,
    },
    {
      id: TASK_IDS.garageDoor,
      homeId: DEMO_HOME_ID,
      name: "Service garage door opener",
      frequency: "Yearly",
      nextDue: toDateStr(subDays(today, 3)),
      completedAt: subDays(today, 1),
    },
    {
      id: TASK_IDS.carpets,
      homeId: DEMO_HOME_ID,
      name: "Deep clean carpets",
      frequency: "Every 6 months",
      nextDue: toDateStr(subDays(today, 7)),
      completedAt: subDays(today, 2),
    },
  ];

  await db.insert(tasks).values(taskRows).onConflictDoNothing();
  console.log(`Seeded ${taskRows.length} tasks.`);
}
