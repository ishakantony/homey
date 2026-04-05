"use server";

import { revalidatePath } from "next/cache";
import { headers, cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { tasks, homes } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod";

// Zod v4 UUID caveat: z.string().uuid() enforces strict RFC 4122 (versions 1-8 only)
// Seed data uses non-standard UUIDs, so use a regex pattern instead
const uuidSchema = z.string().regex(
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/
);

async function verifyTaskOwnership(taskId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { error: "Unauthorized" as const };
  }

  // Validate taskId
  const parsedId = uuidSchema.safeParse(taskId);
  if (!parsedId.success) {
    return { error: "Invalid task ID" as const };
  }

  // Get active home from cookie
  const cookieStore = await cookies();
  const activeHomeId = cookieStore.get("homey_active_home")?.value;

  // Resolve active home
  const userHomes = await db
    .select()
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

  // Verify task exists and belongs to active home
  const [task] = await db
    .select({ id: tasks.id })
    .from(tasks)
    .where(and(eq(tasks.id, taskId), eq(tasks.homeId, activeHome.id)));

  if (!task) {
    return { error: "Task not found" as const };
  }

  return { success: true, taskId, homeId: activeHome.id };
}

export async function markTaskDone(taskId: string) {
  const verification = await verifyTaskOwnership(taskId);
  if ("error" in verification) {
    return { error: verification.error };
  }

  await db
    .update(tasks)
    .set({
      completedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(tasks.id, taskId));

  revalidatePath("/tasks");
  return { success: true };
}

export async function revertTask(taskId: string) {
  const verification = await verifyTaskOwnership(taskId);
  if ("error" in verification) {
    return { error: verification.error };
  }

  await db
    .update(tasks)
    .set({
      completedAt: null,
      updatedAt: new Date(),
    })
    .where(eq(tasks.id, taskId));

  revalidatePath("/tasks");
  return { success: true };
}
