import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { homes } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const activeHomeId = cookieStore.get("homey_active_home")?.value;

  let homeName = "Your Home";
  if (activeHomeId) {
    const home = await db
      .select({ name: homes.name })
      .from(homes)
      .where(eq(homes.id, activeHomeId));
    if (home[0]) homeName = home[0].name;
  }

  return (
    <div className="p-8">
      <h1 className="font-[family-name:var(--font-dm-serif-display)] text-2xl text-charcoal mb-2">
        {homeName}
      </h1>
      <p className="text-warm-gray text-sm">
        Your dashboard will show maintenance tasks and upcoming items here.
      </p>
    </div>
  );
}
