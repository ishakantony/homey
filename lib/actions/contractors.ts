"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { contractors } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod";

const contractorSchema = z.object({
  name: z.string().min(1, "Contractor name is required").max(200, "Name must be 200 characters or less"),
  phone: z.string().optional(),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  trade: z.string().min(1, "Trade is required").max(100),
  vehicleNumber: z.string().optional(),
  nationalId: z.string().optional(),
  notes: z.string().optional(),
});

export async function createContractor(prevState: any, formData: FormData) {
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
    phone: (formData.get("phone") as string) || undefined,
    email: (formData.get("email") as string) || undefined,
    trade: formData.get("trade") as string,
    vehicleNumber: (formData.get("vehicleNumber") as string) || undefined,
    nationalId: (formData.get("nationalId") as string) || undefined,
    notes: (formData.get("notes") as string) || undefined,
  };

  const parsed = contractorSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const { name, phone, email, trade, vehicleNumber, nationalId, notes } = parsed.data;

  await db.insert(contractors).values({
    homeId: activeHomeId,
    name,
    phone: phone || null,
    email: email || null,
    trade,
    vehicleNumber: vehicleNumber || null,
    nationalId: nationalId || null,
    notes: notes || null,
  });

  revalidatePath("/contractors");
  redirect("/contractors");
}

export async function getContractors(homeId: string) {
  return db
    .select()
    .from(contractors)
    .where(eq(contractors.homeId, homeId));
}

export async function getContractor(contractorId: string) {
  const [contractor] = await db
    .select()
    .from(contractors)
    .where(eq(contractors.id, contractorId));
  return contractor;
}

export async function updateContractor(prevState: any, formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }

  const activeHomeId = (await cookies()).get("homey_active_home")?.value;
  if (!activeHomeId) {
    redirect("/select-home");
  }

  const contractorId = formData.get("contractorId") as string;
  if (!contractorId) {
    return { error: { contractorId: ["Contractor ID is required"] } };
  }

  const rawData = {
    name: formData.get("name") as string,
    phone: (formData.get("phone") as string) || undefined,
    email: (formData.get("email") as string) || undefined,
    trade: formData.get("trade") as string,
    vehicleNumber: (formData.get("vehicleNumber") as string) || undefined,
    nationalId: (formData.get("nationalId") as string) || undefined,
    notes: (formData.get("notes") as string) || undefined,
  };

  const parsed = contractorSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const { name, phone, email, trade, vehicleNumber, nationalId, notes } = parsed.data;

  await db
    .update(contractors)
    .set({
      name,
      phone: phone || null,
      email: email || null,
      trade,
      vehicleNumber: vehicleNumber || null,
      nationalId: nationalId || null,
      notes: notes || null,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(contractors.id, contractorId),
        eq(contractors.homeId, activeHomeId)
      )
    );

  revalidatePath("/contractors");
  revalidatePath(`/contractors/${contractorId}`);
  redirect("/contractors");
}

export async function deleteContractor(contractorId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }

  const activeHomeId = (await cookies()).get("homey_active_home")?.value;
  if (!activeHomeId) {
    redirect("/select-home");
  }

  await db
    .delete(contractors)
    .where(
      and(
        eq(contractors.id, contractorId),
        eq(contractors.homeId, activeHomeId)
      )
    );

  revalidatePath("/contractors");
  redirect("/contractors");
}
