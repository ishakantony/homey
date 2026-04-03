"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { tasks, taskReminders } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { RRule } from "rrule";
import { isPast, isToday, isFuture } from "date-fns";
import { createServiceRecordDirect } from "@/lib/actions/serviceRecords";

const taskSchema = z.object({
  name: z.string().min(1, "Task name is required").max(200, "Name must be 200 characters or less"),
  description: z.string().optional(),
  frequency: z.enum(["daily", "weekly", "monthly", "yearly", "custom"]),
  dueDate: z.string().min(1, "Due date is required"),
  contractorId: z.string().uuid().optional(),
  reminders: z.array(z.object({ daysBefore: z.number() })).default([]),
});

export async function createTask(prevState: any, formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }

  const activeHomeId = (await cookies()).get("homey_active_home")?.value;
  if (!activeHomeId) {
    redirect("/select-home");
  }

  const rawData = {
    name: formData.get("name") as string,
    description: (formData.get("description") as string) || undefined,
    frequency: formData.get("frequency") as string,
    dueDate: formData.get("dueDate") as string,
    contractorId: (formData.get("contractorId") as string) || undefined,
  };

  // Parse reminders from form data (multiple reminder inputs)
  const reminderInputs = formData.getAll("reminders") as string[];
  const reminders = reminderInputs
    .map((r) => parseInt(r, 10))
    .filter((n) => !isNaN(n))
    .map((daysBefore) => ({ daysBefore }));

  const parsed = taskSchema.safeParse({ ...rawData, reminders });
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const { name, description, frequency, dueDate, contractorId } = parsed.data;

  // Build recurrence rule from frequency
  let recurrenceRule: string | null = null;
  const dueDateObj = new Date(dueDate);

  if (frequency === "daily") {
    recurrenceRule = `FREQ=DAILY`;
  } else if (frequency === "weekly") {
    recurrenceRule = `FREQ=WEEKLY`;
  } else if (frequency === "monthly") {
    recurrenceRule = `FREQ=MONTHLY`;
  } else if (frequency === "yearly") {
    recurrenceRule = `FREQ=YEARLY`;
  }
  // Custom frequency would need additional form fields

  const [task] = await db
    .insert(tasks)
    .values({
      homeId: activeHomeId,
      name,
      description,
      recurrenceRule,
      nextDue: dueDate,
      contractorId,
    })
    .returning();

  // Create reminders
  if (parsed.data.reminders.length > 0) {
    await db.insert(taskReminders).values(
      parsed.data.reminders.map((r) => ({
        taskId: task.id,
        daysBefore: r.daysBefore,
      }))
    );
  }

  revalidatePath("/tasks");
  redirect("/tasks");
}

export async function getTasks(homeId: string) {
  return db
    .select()
    .from(tasks)
    .where(eq(tasks.homeId, homeId));
}

export async function getTask(taskId: string) {
  const [task] = await db.select().from(tasks).where(eq(tasks.id, taskId));
  return task;
}

export async function updateTask(prevState: any, formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }

  const activeHomeId = (await cookies()).get("homey_active_home")?.value;
  if (!activeHomeId) {
    redirect("/select-home");
  }

  const taskId = formData.get("taskId") as string;
  if (!taskId) {
    return { error: { taskId: ["Task ID is required"] } };
  }

  const rawData = {
    name: formData.get("name") as string,
    description: (formData.get("description") as string) || undefined,
    frequency: formData.get("frequency") as string,
    dueDate: formData.get("dueDate") as string,
    contractorId: (formData.get("contractorId") as string) || undefined,
  };

  // Parse reminders from form data
  const reminderInputs = formData.getAll("reminders") as string[];
  const reminders = reminderInputs
    .map((r) => parseInt(r, 10))
    .filter((n) => !isNaN(n))
    .map((daysBefore) => ({ daysBefore }));

  const parsed = taskSchema.safeParse({ ...rawData, reminders });
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const { name, description, frequency, dueDate, contractorId } = parsed.data;

  // Build recurrence rule from frequency
  let recurrenceRule: string | null = null;
  const dueDateObj = new Date(dueDate);

  if (frequency === "daily") {
    recurrenceRule = `FREQ=DAILY`;
  } else if (frequency === "weekly") {
    recurrenceRule = `FREQ=WEEKLY`;
  } else if (frequency === "monthly") {
    recurrenceRule = `FREQ=MONTHLY`;
  } else if (frequency === "yearly") {
    recurrenceRule = `FREQ=YEARLY`;
  }

  await db
    .update(tasks)
    .set({
      name,
      description,
      recurrenceRule,
      nextDue: dueDate,
      contractorId,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(tasks.id, taskId),
        eq(tasks.homeId, activeHomeId)
      )
    );

  // Delete existing reminders and create new ones
  await db.delete(taskReminders).where(eq(taskReminders.taskId, taskId));
  if (parsed.data.reminders.length > 0) {
    await db.insert(taskReminders).values(
      parsed.data.reminders.map((r) => ({
        taskId,
        daysBefore: r.daysBefore,
      }))
    );
  }

  revalidatePath("/tasks");
  revalidatePath(`/tasks/${taskId}`);
  redirect("/tasks");
}

export async function deleteTask(taskId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }

  const activeHomeId = (await cookies()).get("homey_active_home")?.value;
  if (!activeHomeId) {
    redirect("/select-home");
  }

  await db
    .delete(tasks)
    .where(
      and(
        eq(tasks.id, taskId),
        eq(tasks.homeId, activeHomeId)
      )
    );

  revalidatePath("/tasks");
  redirect("/tasks");
}

export async function markTaskDone(taskId: string, serviceRecordData?: {
  contractorId?: string;
  cost?: number;
  notes?: string;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }

  const activeHomeId = (await cookies()).get("homey_active_home")?.value;
  if (!activeHomeId) {
    redirect("/select-home");
  }

  const [task] = await db
    .select()
    .from(tasks)
    .where(
      and(
        eq(tasks.id, taskId),
        eq(tasks.homeId, activeHomeId)
      )
    );

  if (!task) {
    redirect("/tasks");
  }

  let nextDue: Date | null = null;

  // Calculate next due date if task is recurring
  if (task.recurrenceRule) {
    try {
      const rule = RRule.fromString(task.recurrenceRule);
      const next = rule.after(new Date());
      nextDue = next || null;
    } catch (error) {
      console.error("Failed to parse recurrence rule:", error);
    }
  }

  // Non-recurring tasks stay done (nextDue = null)

  await db
    .update(tasks)
    .set({
      nextDue: nextDue ? nextDue.toISOString().split('T')[0] : null,
      completedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(tasks.id, taskId));

  // Create service record if data provided
  if (serviceRecordData) {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
    await createServiceRecordDirect({
      homeId: activeHomeId,
      taskId: taskId,
      contractorId: serviceRecordData.contractorId,
      cost: serviceRecordData.cost,
      date: today,
      notes: serviceRecordData.notes || `Task completed: ${task.name}`
    });
  }

  revalidatePath("/tasks");
  revalidatePath(`/tasks/${taskId}`);
  redirect("/tasks");
}

// Helper function to calculate task status
export async function getTaskStatus(nextDue: Date | string | null): Promise<"overdue" | "due_today" | "upcoming" | "done"> {
  if (!nextDue) {
    return "done";
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dueDate = new Date(nextDue);
  dueDate.setHours(0, 0, 0, 0);

  if (isPast(dueDate)) {
    return "overdue";
  } else if (isToday(dueDate)) {
    return "due_today";
  } else if (isFuture(dueDate)) {
    return "upcoming";
  }

  return "upcoming";
}
