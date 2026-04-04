import { redirect } from "next/navigation";
import { headers, cookies } from "next/headers";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { homes } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { selectHome } from "@/lib/actions/homes";
import type { Home } from "@/lib/db/schema";

function HomeIcon({ type }: { type: Home["type"] }) {
  if (type === "house") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        width="24"
        height="24"
        aria-hidden="true"
      >
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    );
  }
  if (type === "apartment") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        width="24"
        height="24"
        aria-hidden="true"
      >
        <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
        <path d="M9 22v-4h6v4" />
        <line x1="8" y1="6" x2="8" y2="6.01" />
        <line x1="12" y1="6" x2="12" y2="6.01" />
        <line x1="16" y1="6" x2="16" y2="6.01" />
        <line x1="8" y1="10" x2="8" y2="10.01" />
        <line x1="12" y1="10" x2="12" y2="10.01" />
        <line x1="16" y1="10" x2="16" y2="10.01" />
        <line x1="8" y1="14" x2="8" y2="14.01" />
        <line x1="12" y1="14" x2="12" y2="14.01" />
        <line x1="16" y1="14" x2="16" y2="14.01" />
      </svg>
    );
  }
  if (type === "condo") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        width="24"
        height="24"
        aria-hidden="true"
      >
        <path d="M2 22h20" />
        <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18" />
        <line x1="10" y1="6" x2="10" y2="6.01" />
        <line x1="14" y1="6" x2="14" y2="6.01" />
        <line x1="10" y1="10" x2="10" y2="10.01" />
        <line x1="14" y1="10" x2="14" y2="10.01" />
        <line x1="10" y1="14" x2="10" y2="14.01" />
        <line x1="14" y1="14" x2="14" y2="14.01" />
        <rect x="10" y="18" width="4" height="4" />
      </svg>
    );
  }
  // other
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      width="24"
      height="24"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
      <circle cx="5" cy="12" r="1" />
    </svg>
  );
}

function getIconColors(type: Home["type"]): {
  bg: string;
  color: string;
} {
  switch (type) {
    case "house":
      return { bg: "var(--terracotta-light)", color: "var(--terracotta)" };
    case "apartment":
      return { bg: "var(--cream-dark)", color: "var(--warm-gray)" };
    case "condo":
      return { bg: "var(--sage-light)", color: "var(--sage-deep)" };
    case "other":
      return { bg: "var(--cream)", color: "var(--warm-gray)" };
    default:
      return { bg: "var(--cream)", color: "var(--warm-gray)" };
  }
}

function getBadgeColors(type: Home["type"]): {
  bg: string;
  color: string;
} {
  switch (type) {
    case "house":
      return { bg: "var(--terracotta-light)", color: "var(--terracotta)" };
    case "apartment":
      return { bg: "var(--cream-dark)", color: "var(--warm-gray)" };
    case "condo":
      return { bg: "var(--sage-light)", color: "var(--sage-deep)" };
    case "other":
      return { bg: "var(--cream-dark)", color: "var(--warm-gray)" };
    default:
      return { bg: "var(--cream-dark)", color: "var(--warm-gray)" };
  }
}

export default async function SelectHomePage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }

  const userHomes = await db
    .select()
    .from(homes)
    .where(eq(homes.userId, session.user.id))
    .orderBy(desc(homes.lastUsedAt));

  if (userHomes.length === 0) {
    redirect("/create-home");
  }

  const cookieStore = await cookies();
  const activeHomeId = cookieStore.get("homey_active_home")?.value;

  return (
    <>
      {/* Header */}
      <div
        style={{
          textAlign: "center",
          marginBottom: "2.25rem",
          opacity: 0,
          animation: "fadeSlideUp 0.8s 0.2s forwards",
        }}
      >
        <Link
          href="/"
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: "2rem",
            color: "var(--charcoal)",
            textDecoration: "none",
            letterSpacing: "-0.02em",
            display: "inline-block",
            marginBottom: "0.5rem",
          }}
        >
          Home<span style={{ color: "var(--sage)" }}>y</span>
        </Link>
        <p
          style={{
            fontSize: "0.95rem",
            color: "var(--warm-gray)",
            fontWeight: 400,
            lineHeight: 1.5,
          }}
        >
          Choose a home to manage
        </p>
      </div>

      {/* Home list */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "0.75rem",
          marginBottom: "1.5rem",
        }}
      >
        {userHomes.map((home, index) => {
          const isActive = home.id === activeHomeId;
          const iconColors = getIconColors(home.type);
          const badgeColors = getBadgeColors(home.type);
          const delay = 0.35 + index * 0.1;

          return (
            <form
              key={home.id}
              action={async () => {
                "use server";
                await selectHome(home.id);
              }}
            >
              <button
                type="submit"
                style={{
                  width: "100%",
                  textAlign: "left",
                  background: "none",
                  border: "none",
                  padding: 0,
                  cursor: "pointer",
                }}
              >
                <div
                  style={{
                    background: isActive ? "var(--sage-light)" : "var(--white)",
                    borderRadius: "24px",
                    padding: "1.35rem 1.5rem",
                    boxShadow:
                      "0 4px 24px rgba(0,0,0,0.05), 0 1px 3px rgba(0,0,0,0.03)",
                    display: "flex",
                    alignItems: "center",
                    gap: "1rem",
                    position: "relative",
                    overflow: "hidden",
                    opacity: 0,
                    animation: `fadeSlideUp 0.6s ${delay}s forwards`,
                    borderLeft: isActive
                      ? "4px solid var(--sage)"
                      : "4px solid transparent",
                  }}
                >
                  {/* Active badge */}
                  {isActive && (
                    <span
                      style={{
                        position: "absolute",
                        top: "1rem",
                        right: "1rem",
                        fontSize: "0.62rem",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                        color: "var(--sage-deep)",
                        background: "rgba(124, 154, 130, 0.2)",
                        padding: "0.2rem 0.55rem",
                        borderRadius: "100px",
                      }}
                    >
                      Active
                    </span>
                  )}

                  {/* Home type icon */}
                  <div
                    style={{
                      width: "52px",
                      height: "52px",
                      borderRadius: "16px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      background: iconColors.bg,
                      color: iconColors.color,
                    }}
                  >
                    <HomeIcon type={home.type} />
                  </div>

                  {/* Home info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontFamily: "var(--font-serif)",
                        fontSize: "1.1rem",
                        color: "var(--charcoal)",
                        lineHeight: 1.3,
                        marginBottom: "0.2rem",
                      }}
                    >
                      {home.name}
                    </div>
                    <div
                      style={{
                        fontSize: "0.8rem",
                        color: "var(--warm-gray)",
                        fontWeight: 400,
                        lineHeight: 1.4,
                        marginBottom: "0.35rem",
                      }}
                    >
                      {home.address ?? "No address"}
                    </div>
                    <span
                      style={{
                        fontSize: "0.65rem",
                        fontWeight: 600,
                        padding: "0.15rem 0.5rem",
                        borderRadius: "100px",
                        display: "inline-block",
                        textTransform: "uppercase",
                        background: badgeColors.bg,
                        color: badgeColors.color,
                      }}
                    >
                      {home.type}
                    </span>
                  </div>

                  {/* Chevron */}
                  <div
                    style={{
                      flexShrink: 0,
                      color: isActive
                        ? "var(--sage-deep)"
                        : "var(--warm-gray-light)",
                    }}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      width="20"
                      height="20"
                      aria-hidden="true"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                </div>
              </button>
            </form>
          );
        })}
      </div>

      {/* Add new home */}
      <Link
        href="/create-home"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.5rem",
          width: "100%",
          padding: "0.9rem 2rem",
          borderRadius: "100px",
          border: "1.5px solid var(--sage)",
          background: "transparent",
          fontFamily: "var(--font-sans)",
          fontWeight: 600,
          fontSize: "0.9rem",
          color: "var(--sage-deep)",
          textDecoration: "none",
          opacity: 0,
          animation: "fadeSlideUp 0.6s 0.65s forwards",
        }}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          width="18"
          height="18"
          aria-hidden="true"
        >
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        Add new home
      </Link>
    </>
  );
}
