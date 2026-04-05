"use server";

import { revalidatePath } from "next/cache";
import { headers, cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { tasks, homes } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod";

const taskIdSchema = z.string().regex(/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/);

async function getActiveHome() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;

  const userHomes = await db
    .select()
    .from(homes)
    .where(eq(homes.userId, session.user.id))
    .orderBy(homes.createdAt);

  if (userHomes.length === 0) return null;

  const cookieStore = await cookies();
  const activeHomeId = cookieStore.get("homey_active_home")?.value;

  return (
    userHomes.find((h) => h.id === activeHomeId) ??
    [...userHomes].sort(
      (a, b) => (b.lastUsedAt?.getTime() ?? 0) - (a.lastUsedAt?.getTime() ?? 0)
    )[0]
  );
}

export async function markTaskDone(taskId: string) {
  const parsed = taskIdSchema.safeParse(taskId);
  if (!parsed.success) {
    return { error: "Invalid task ID" };
  }

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { error: "Unauthorized" };
  }

  const activeHome = await getActiveHome();
  if (!activeHome) {
    return { error: "Unauthorized" };
  }

  const [task] = await db
    .select()
    .from(tasks)
    .where(and(eq(tasks.id, taskId), eq(tasks.homeId, activeHome.id)));

  if (!task) {
    return { error: "Task not found" };
  }

  await db
    .update(tasks)
    .set({ completedAt: new Date(), updatedAt: new Date() })
    .where(eq(tasks.id, taskId));

  revalidatePath("/tasks");
  return { success: true };
}

export async function revertTask(taskId: string) {
  const parsed = taskIdSchema.safeParse(taskId);
  if (!parsed.success) {
    return { error: "Invalid task ID" };
  }

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { error: "Unauthorized" };
  }

  const activeHome = await getActiveHome();
  if (!activeHome) {
    return { error: "Unauthorized" };
  }

  const [task] = await db
    .select()
    .from(tasks)
    .where(and(eq(tasks.id, taskId), eq(tasks.homeId, activeHome.id)));

  if (!task) {
    return { error: "Task not found" };
  }

  await db
    .update(tasks)
    .set({ completedAt: null, updatedAt: new Date() })
    .where(eq(tasks.id, taskId));

  revalidatePath("/tasks");
  return { success: true };
}