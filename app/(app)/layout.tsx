import { redirect } from "next/navigation";
import { headers, cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { homes } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { Sidebar } from "@/components/sidebar/Sidebar";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Auth guard
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }

  // Fetch all homes for this user
  const userHomes = await db
    .select()
    .from(homes)
    .where(eq(homes.userId, session.user.id))
    .orderBy(homes.createdAt);

  // Home guard: redirect to create-home if no homes exist
  if (userHomes.length === 0) {
    redirect("/create-home");
  }

  // Resolve active home: prefer cookie, fall back to most recently used, then first
  const cookieStore = await cookies();
  const activeHomeId = cookieStore.get("homey_active_home")?.value;

  const activeHome =
    userHomes.find((h) => h.id === activeHomeId) ??
    [...userHomes].sort(
      (a, b) => (b.lastUsedAt?.getTime() ?? 0) - (a.lastUsedAt?.getTime() ?? 0)
    )[0];

  return (
    <div className="flex min-h-screen">
      <Sidebar home={activeHome} />
      <main
        style={{ marginLeft: "260px" }}
        className="flex-1 relative z-[1]"
      >
        {children}
      </main>
    </div>
  );
}
