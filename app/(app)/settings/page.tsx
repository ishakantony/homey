import { redirect } from "next/navigation";
import { headers, cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { homes } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { ManageHomes } from "./ManageHomes";

export default async function SettingsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const userHomes = await db
    .select()
    .from(homes)
    .where(eq(homes.userId, session.user.id))
    .orderBy(homes.createdAt);

  const activeHomeId = (await cookies()).get("homey_active_home")?.value;

  return (
    <div className="p-8 max-w-2xl">
      <h1
        className="font-[family-name:var(--font-dm-serif-display)] text-charcoal"
        style={{ fontSize: "1.75rem" }}
      >
        Settings
      </h1>

      <section className="mt-8">
        <h2
          className="font-[family-name:var(--font-dm-serif-display)] text-charcoal mb-4"
          style={{ fontSize: "1.25rem" }}
        >
          Account
        </h2>
        <p className="text-warm-gray text-sm">
          Account settings will be available here.
        </p>
      </section>

      <section className="mt-8">
        <h2
          className="font-[family-name:var(--font-dm-serif-display)] text-charcoal mb-4"
          style={{ fontSize: "1.25rem" }}
        >
          Manage Homes
        </h2>
        <ManageHomes homes={userHomes} activeHomeId={activeHomeId} />
      </section>
    </div>
  );
}
