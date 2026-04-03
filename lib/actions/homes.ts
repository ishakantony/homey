"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { homes } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod";

const homeSchema = z.object({
  name: z.string().min(1, "Home name is required").max(100, "Name must be 100 characters or less"),
  address: z.string().max(300, "Address must be 300 characters or less").optional(),
  type: z.enum(["house", "apartment", "condo", "other"]),
});

export async function createHome(formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }

  const rawData = {
    name: formData.get("name") as string,
    address: (formData.get("address") as string) || undefined,
    type: formData.get("type") as string,
  };

  const parsed = homeSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const [created] = await db
    .insert(homes)
    .values({
      userId: session.user.id,
      name: parsed.data.name,
      address: parsed.data.address,
      type: parsed.data.type,
      lastUsedAt: new Date(),
    })
    .returning({ id: homes.id });

  (await cookies()).set("homey_active_home", created.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });

  revalidatePath("/");
  redirect("/dashboard");
}

export async function updateHome(homeId: string, formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }

  const rawData = {
    name: formData.get("name") as string,
    address: (formData.get("address") as string) || undefined,
    type: formData.get("type") as string,
  };

  const parsed = homeSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  await db
    .update(homes)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(and(eq(homes.id, homeId), eq(homes.userId, session.user.id)));

  revalidatePath("/");
  redirect("/settings");
}

export async function deleteHome(homeId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }

  await db
    .delete(homes)
    .where(and(eq(homes.id, homeId), eq(homes.userId, session.user.id)));

  const cookieStore = await cookies();
  if (cookieStore.get("homey_active_home")?.value === homeId) {
    cookieStore.delete("homey_active_home");
  }

  const remaining = await db
    .select({ id: homes.id })
    .from(homes)
    .where(eq(homes.userId, session.user.id));

  revalidatePath("/");

  if (remaining.length === 0) {
    redirect("/create-home");
  } else {
    redirect("/select-home");
  }
}

export async function selectHome(homeId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }

  const [home] = await db
    .select({ id: homes.id })
    .from(homes)
    .where(and(eq(homes.id, homeId), eq(homes.userId, session.user.id)));

  if (!home) {
    redirect("/select-home");
  }

  await db
    .update(homes)
    .set({ lastUsedAt: new Date() })
    .where(eq(homes.id, homeId));

  (await cookies()).set("homey_active_home", homeId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });

  revalidatePath("/dashboard");
  redirect("/dashboard");
}
