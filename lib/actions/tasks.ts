"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { tasks, homes } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod";

const taskIdSchema = z
  .string()
  .regex(
    /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/,
    "Invalid task ID"
  );

async function getAuthAndHome() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { error: "Unauthorized" as const };
  }

  const cookieStore = await cookies();
  const activeHomeId = cookieStore.get("homey_active_home")?.value;

  const userHomes = await db
    .select({ id: homes.id, lastUsedAt: homes.lastUsedAt })
    .from(homes)
    .where(eq(homes.userId, session.user.id));

  const activeHome =
    userHomes.find((h) => h.id === activeHomeId) ??
    [...userHomes].sort(
      (a, b) => (b.lastUsedAt?.getTime() ?? 0) - (a.lastUsedAt?.getTime() ?? 0)
    )[0];

  if (!activeHome) {
    return { error: "Unauthorized" as const };
  }

  return { session, homeId: activeHome.id };
}

export async function markTaskDone(taskId: string) {
  const parsed = taskIdSchema.safeParse(taskId);
  if (!parsed.success) {
    return { error: "Invalid task ID" };
  }

  const authResult = await getAuthAndHome();
  if ("error" in authResult) {
    return { error: authResult.error };
  }

  const [task] = await db
    .select({ id: tasks.id })
    .from(tasks)
    .where(and(eq(tasks.id, parsed.data), eq(tasks.homeId, authResult.homeId)));

  if (!task) {
    return { error: "Task not found" };
  }

  await db
    .update(tasks)
    .set({ completedAt: new Date(), updatedAt: new Date() })
    .where(eq(tasks.id, parsed.data));

  revalidatePath("/tasks");
  return { success: true };
}

export async function revertTask(taskId: string) {
  const parsed = taskIdSchema.safeParse(taskId);
  if (!parsed.success) {
    return { error: "Invalid task ID" };
  }

  const authResult = await getAuthAndHome();
  if ("error" in authResult) {
    return { error: authResult.error };
  }

  const [task] = await db
    .select({ id: tasks.id })
    .from(tasks)
    .where(and(eq(tasks.id, parsed.data), eq(tasks.homeId, authResult.homeId)));

  if (!task) {
    return { error: "Task not found" };
  }

  await db
    .update(tasks)
    .set({ completedAt: null, updatedAt: new Date() })
    .where(eq(tasks.id, parsed.data));

  revalidatePath("/tasks");
  return { success: true };
}
