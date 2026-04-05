"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { tasks, homes } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod";

// Zod v4 UUID caveat: z.string().uuid() rejects non-standard UUIDs (version 0) used in seed data.
// Use regex pattern instead.
const taskIdSchema = z
  .string()
  .regex(
    /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/
  );

async function resolveActiveHomeId(userId: string): Promise<string | null> {
  const cookieStore = await cookies();
  const activeHomeId = cookieStore.get("homey_active_home")?.value;

  const userHomes = await db
    .select({ id: homes.id, lastUsedAt: homes.lastUsedAt })
    .from(homes)
    .where(eq(homes.userId, userId));

  if (userHomes.length === 0) return null;

  const activeHome =
    userHomes.find((h) => h.id === activeHomeId) ??
    [...userHomes].sort(
      (a, b) => (b.lastUsedAt?.getTime() ?? 0) - (a.lastUsedAt?.getTime() ?? 0)
    )[0];

  return activeHome.id;
}

export async function markTaskDone(
  taskId: string
): Promise<{ success: true } | { error: string }> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "Unauthorized" };

  const parsed = taskIdSchema.safeParse(taskId);
  if (!parsed.success) return { error: "Invalid task ID" };

  const activeHomeId = await resolveActiveHomeId(session.user.id);
  if (!activeHomeId) return { error: "Unauthorized" };

  const [task] = await db
    .select({ id: tasks.id })
    .from(tasks)
    .where(and(eq(tasks.id, taskId), eq(tasks.homeId, activeHomeId)));

  if (!task) return { error: "Task not found" };

  await db
    .update(tasks)
    .set({ completedAt: new Date(), updatedAt: new Date() })
    .where(eq(tasks.id, taskId));

  revalidatePath("/tasks");
  return { success: true };
}

export async function revertTask(
  taskId: string
): Promise<{ success: true } | { error: string }> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "Unauthorized" };

  const parsed = taskIdSchema.safeParse(taskId);
  if (!parsed.success) return { error: "Invalid task ID" };

  const activeHomeId = await resolveActiveHomeId(session.user.id);
  if (!activeHomeId) return { error: "Unauthorized" };

  const [task] = await db
    .select({ id: tasks.id })
    .from(tasks)
    .where(and(eq(tasks.id, taskId), eq(tasks.homeId, activeHomeId)));

  if (!task) return { error: "Task not found" };

  await db
    .update(tasks)
    .set({ completedAt: null, updatedAt: new Date() })
    .where(eq(tasks.id, taskId));

  revalidatePath("/tasks");
  return { success: true };
}
