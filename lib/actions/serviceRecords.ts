"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { serviceRecords } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { z } from "zod";

const serviceRecordSchema = z.object({
  taskId: z.string().uuid().optional(),
  contractorId: z.string().uuid().optional(),
  cost: z.string().optional(),
  date: z.string().min(1, "Date is required"),
  notes: z.string().optional(),
});

// Helper function to create service record directly with data (used by markTaskDone)
export async function createServiceRecordDirect(data: {
  homeId: string;
  taskId?: string;
  contractorId?: string;
  cost?: number;
  date: string;
  notes?: string;
}) {
  await db.insert(serviceRecords).values({
    homeId: data.homeId,
    taskId: data.taskId || null,
    contractorId: data.contractorId || null,
    cost: data.cost ? data.cost.toString() : null,
    date: data.date,
    notes: data.notes || null,
  });
  revalidatePath("/records");
  revalidatePath("/tasks");
}

export async function createServiceRecord(prevState: any, formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }

  const activeHomeId = (await cookies()).get("homey_active_home")?.value;
  if (!activeHomeId) {
    redirect("/select-home");
  }

  const rawData = {
    taskId: (formData.get("taskId") as string) || undefined,
    contractorId: (formData.get("contractorId") as string) || undefined,
    cost: (formData.get("cost") as string) || undefined,
    date: formData.get("date") as string,
    notes: (formData.get("notes") as string) || undefined,
  };

  const parsed = serviceRecordSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const { taskId, contractorId, cost, date, notes } = parsed.data;

  await db.insert(serviceRecords).values({
    homeId: activeHomeId,
    taskId: taskId || null,
    contractorId: contractorId || null,
    cost: cost || null,
    date,
    notes: notes || null,
  });

  revalidatePath("/records");
  redirect("/records");
}

export async function getServiceRecords(homeId: string) {
  return db
    .select()
    .from(serviceRecords)
    .where(eq(serviceRecords.homeId, homeId))
    .orderBy(desc(serviceRecords.date));
}

export async function getServiceRecord(recordId: string) {
  const [record] = await db
    .select()
    .from(serviceRecords)
    .where(eq(serviceRecords.id, recordId));
  return record;
}

export async function updateServiceRecord(prevState: any, formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }

  const activeHomeId = (await cookies()).get("homey_active_home")?.value;
  if (!activeHomeId) {
    redirect("/select-home");
  }

  const recordId = formData.get("recordId") as string;
  if (!recordId) {
    return { error: { recordId: ["Record ID is required"] } };
  }

  const rawData = {
    taskId: (formData.get("taskId") as string) || undefined,
    contractorId: (formData.get("contractorId") as string) || undefined,
    cost: (formData.get("cost") as string) || undefined,
    date: formData.get("date") as string,
    notes: (formData.get("notes") as string) || undefined,
  };

  const parsed = serviceRecordSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const { taskId, contractorId, cost, date, notes } = parsed.data;

  await db
    .update(serviceRecords)
    .set({
      taskId: taskId || null,
      contractorId: contractorId || null,
      cost: cost || null,
      date,
      notes: notes || null,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(serviceRecords.id, recordId),
        eq(serviceRecords.homeId, activeHomeId)
      )
    );

  revalidatePath("/records");
  revalidatePath(`/records/${recordId}`);
  redirect("/records");
}

export async function deleteServiceRecord(recordId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }

  const activeHomeId = (await cookies()).get("homey_active_home")?.value;
  if (!activeHomeId) {
    redirect("/select-home");
  }

  await db
    .delete(serviceRecords)
    .where(
      and(
        eq(serviceRecords.id, recordId),
        eq(serviceRecords.homeId, activeHomeId)
      )
    );

  revalidatePath("/records");
  redirect("/records");
}
