import { type NodePgDatabase } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";
import { subDays, addDays, addWeeks, addMonths, format } from "date-fns";
import { tradeCategories, homes, tasks, user } from "./schema";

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

// Hardcoded UUIDs for tasks to ensure idempotency
const TASK_IDS = {
  hvacFilter: "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
  kitchenExhaust: "b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e",
  smokeDetector: "c3d4e5f6-a7b8-4c9d-0e1f-2a3b4c5d6e7f",
  waterShutoff: "d4e5f6a7-b8c9-4d0e-1f2a-3b4c5d6e7f8a",
  roofInspect: "e5f6a7b8-c9d0-4e1f-2a3b-4c5d6e7f8a9b",
  waterHeater: "f6a7b8c9-d0e1-4f2a-3b4c-5d6e7f8a9b0c",
  deckReseal: "a7b8c9d0-e1f2-4a3b-4c5d-6e7f8a9b0c1d",
  garageDoor: "b8c9d0e1-f2a3-4b4c-5d6e-7f8a9b0c1d2e",
  carpetClean: "c9d0e1f2-a3b4-4c5d-6e7f-8a9b0c1d2e3f",
};

async function seedTradeCategories(db: NodePgDatabase<Record<string, unknown>>) {
  console.log("Seeding trade categories...");
  const rows = TRADE_CATEGORIES.map((name) => ({ name }));
  await db.insert(tradeCategories).values(rows).onConflictDoNothing();
  console.log(`Seeded ${TRADE_CATEGORIES.length} trade categories.`);
}

async function seedDemoUser(db: NodePgDatabase<Record<string, unknown>>) {
  console.log("Checking for demo user...");

  // Dynamic import to avoid env var crash (scripts/migrate.ts calls dotenv config() after imports)
  const { auth } = await import("../auth");

  const existingUser = await db
    .select()
    .from(user)
    .where(eq(user.email, "demo@homey.local"))
    .limit(1);

  if (existingUser.length > 0) {
    console.log("Demo user already exists.");
    return existingUser[0];
  }

  console.log("Creating demo user...");
  await auth.api.signUpEmail({
    body: {
      name: "Demo User",
      email: "demo@homey.local",
      password: "password123",
    },
  });

  const [demoUser] = await db
    .select()
    .from(user)
    .where(eq(user.email, "demo@homey.local"));

  console.log("Demo user created.");
  return demoUser;
}

async function seedDemoHome(
  db: NodePgDatabase<Record<string, unknown>>,
  userId: string
) {
  console.log("Seeding demo home...");

  await db
    .insert(homes)
    .values({
      id: DEMO_HOME_ID,
      userId,
      name: "Our Home",
      type: "house",
    })
    .onConflictDoNothing();

  console.log("Demo home seeded.");
  return DEMO_HOME_ID;
}

// Helper to format date as YYYY-MM-DD for the date type column
function toDateString(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

async function seedTasks(db: NodePgDatabase<Record<string, unknown>>, homeId: string) {
  console.log("Seeding tasks...");

  const today = new Date();
  const todayStr = toDateString(today);

  const tasksData = [
    // Overdue tasks
    {
      id: TASK_IDS.hvacFilter,
      homeId,
      name: "Replace HVAC filter",
      frequency: "Monthly",
      nextDue: toDateString(subDays(today, 5)),
      completedAt: null as Date | null,
    },
    {
      id: TASK_IDS.kitchenExhaust,
      homeId,
      name: "Clean kitchen exhaust fan",
      frequency: "Quarterly",
      nextDue: toDateString(subDays(today, 10)),
      completedAt: null as Date | null,
    },
    // Due today tasks
    {
      id: TASK_IDS.smokeDetector,
      homeId,
      name: "Check smoke detector batteries",
      frequency: "Every 6 months",
      nextDue: todayStr,
      completedAt: null as Date | null,
    },
    {
      id: TASK_IDS.waterShutoff,
      homeId,
      name: "Test water shutoff valves",
      frequency: "Yearly",
      nextDue: todayStr,
      completedAt: null as Date | null,
    },
    // Upcoming tasks
    {
      id: TASK_IDS.roofInspect,
      homeId,
      name: "Inspect roof for damage",
      frequency: "Yearly",
      nextDue: toDateString(addWeeks(today, 2)),
      completedAt: null as Date | null,
    },
    {
      id: TASK_IDS.waterHeater,
      homeId,
      name: "Flush water heater",
      frequency: "Yearly",
      nextDue: toDateString(addMonths(today, 1)),
      completedAt: null as Date | null,
    },
    // Upcoming (no date)
    {
      id: TASK_IDS.deckReseal,
      homeId,
      name: "Reseal deck wood",
      frequency: null as string | null,
      nextDue: null as string | null,
      completedAt: null as Date | null,
    },
    // Completed tasks
    {
      id: TASK_IDS.garageDoor,
      homeId,
      name: "Service garage door opener",
      frequency: "Yearly",
      nextDue: toDateString(subDays(today, 3)),
      completedAt: subDays(today, 1),
    },
    {
      id: TASK_IDS.carpetClean,
      homeId,
      name: "Deep clean carpets",
      frequency: "Every 6 months",
      nextDue: toDateString(subDays(today, 7)),
      completedAt: subDays(today, 2),
    },
  ];

  for (const task of tasksData) {
    await db.insert(tasks).values(task).onConflictDoNothing();
  }

  console.log(`Seeded ${tasksData.length} tasks.`);
}

export async function seed(db: NodePgDatabase<Record<string, unknown>>) {
  await seedTradeCategories(db);

  const demoUser = await seedDemoUser(db);
  const homeId = await seedDemoHome(db, demoUser.id);
  await seedTasks(db, homeId);

  console.log("Seed complete.");
}
