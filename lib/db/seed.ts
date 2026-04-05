import { type NodePgDatabase } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";
import { tradeCategories, homes, tasks, user } from "./schema";
import { subDays, addWeeks, addMonths, format } from "date-fns";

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

const TASK_UUIDS = {
  replaceHvacFilter: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  cleanKitchenExhaustFan: "b2c3d4e5-f6a7-8901-bcde-f12345678901",
  checkSmokeDetectors: "c3d4e5f6-a7b8-9012-cdef-123456789012",
  testWaterShutoffValves: "d4e5f6a7-b8c9-0123-def1-234567890123",
  inspectRoofDamage: "e5f6a7b8-c9d0-1234-ef12-345678901234",
  flushWaterHeater: "f6a7b8c9-d0e1-2345-f123-456789012345",
  resealDeckWood: "a7b8c9d0-e1f2-3456-1234-567890123456",
  serviceGarageDoorOpener: "b8c9d0e1-f2a3-4567-2345-678901234567",
  deepCleanCarpets: "c9d0e1f2-a3b4-5678-3456-789012345678",
};

function formatDate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export async function seed(db: NodePgDatabase<Record<string, unknown>>) {
  console.log("Seeding trade categories...");
  const categoryRows = TRADE_CATEGORIES.map((name) => ({ name }));
  await db.insert(tradeCategories).values(categoryRows).onConflictDoNothing();
  console.log(`Seeded ${TRADE_CATEGORIES.length} trade categories.`);

  console.log("Seeding demo user...");
  const { auth } = await import("../auth");

  const [existingUser] = await db.select().from(user).where(eq(user.email, "demo@homey.local"));

  let demoUserId: string;
  if (!existingUser) {
    await auth.api.signUpEmail({
      body: {
        name: "Demo User",
        email: "demo@homey.local",
        password: "password123",
      },
    });
    const [newUser] = await db.select().from(user).where(eq(user.email, "demo@homey.local"));
    demoUserId = newUser.id;
    console.log("Created demo user.");
  } else {
    demoUserId = existingUser.id;
    console.log("Demo user already exists.");
  }

  console.log("Seeding demo home...");
  await db
    .insert(homes)
    .values({
      id: HOME_ID,
      userId: demoUserId,
      name: "Our Home",
      type: "house",
    })
    .onConflictDoNothing();
  console.log("Seeded demo home.");

  console.log("Seeding tasks...");
  const today = new Date();
  const taskRows = [
    {
      id: TASK_UUIDS.replaceHvacFilter,
      homeId: HOME_ID,
      name: "Replace HVAC filter",
      frequency: "Monthly",
      nextDue: formatDate(subDays(today, 5)),
    },
    {
      id: TASK_UUIDS.cleanKitchenExhaustFan,
      homeId: HOME_ID,
      name: "Clean kitchen exhaust fan",
      frequency: "Quarterly",
      nextDue: formatDate(subDays(today, 10)),
    },
    {
      id: TASK_UUIDS.checkSmokeDetectors,
      homeId: HOME_ID,
      name: "Check smoke detector batteries",
      frequency: "Every 6 months",
      nextDue: formatDate(today),
    },
    {
      id: TASK_UUIDS.testWaterShutoffValves,
      homeId: HOME_ID,
      name: "Test water shutoff valves",
      frequency: "Yearly",
      nextDue: formatDate(today),
    },
    {
      id: TASK_UUIDS.inspectRoofDamage,
      homeId: HOME_ID,
      name: "Inspect roof for damage",
      frequency: "Yearly",
      nextDue: formatDate(addWeeks(today, 2)),
    },
    {
      id: TASK_UUIDS.flushWaterHeater,
      homeId: HOME_ID,
      name: "Flush water heater",
      frequency: "Yearly",
      nextDue: formatDate(addMonths(today, 1)),
    },
    {
      id: TASK_UUIDS.resealDeckWood,
      homeId: HOME_ID,
      name: "Reseal deck wood",
      frequency: null,
      nextDue: null,
    },
    {
      id: TASK_UUIDS.serviceGarageDoorOpener,
      homeId: HOME_ID,
      name: "Service garage door opener",
      frequency: "Yearly",
      nextDue: formatDate(subDays(today, 3)),
      completedAt: subDays(today, 1),
    },
    {
      id: TASK_UUIDS.deepCleanCarpets,
      homeId: HOME_ID,
      name: "Deep clean carpets",
      frequency: "Every 6 months",
      nextDue: formatDate(subDays(today, 7)),
      completedAt: subDays(today, 2),
    },
  ];

  await db.insert(tasks).values(taskRows).onConflictDoNothing();
  console.log(`Seeded ${taskRows.length} tasks.`);
}