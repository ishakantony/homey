import Link from "next/link";
import { SidebarNav } from "./SidebarNav";
import type { Home } from "@/lib/db/schema";

interface SidebarProps {
  home: Home;
}

export function Sidebar({ home }: SidebarProps) {
  return (
    <aside
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        bottom: 0,
        width: "260px",
        background: "var(--white)",
        borderRight: "1px solid var(--cream-dark)",
        zIndex: 100,
        display: "flex",
        flexDirection: "column",
        padding: "2rem 0",
      }}
    >
      {/* Logo */}
      <Link
        href="/dashboard"
        style={{
          fontFamily: "var(--font-serif)",
          fontSize: "1.5rem",
          color: "var(--charcoal)",
          textDecoration: "none",
          letterSpacing: "-0.02em",
          padding: "0 1.75rem",
          marginBottom: "0.25rem",
          display: "block",
        }}
      >
        Home<span style={{ color: "var(--sage)" }}>y</span>
      </Link>

      {/* Home name — clicking navigates to /select-home per D-11 */}
      <div
        style={{
          padding: "0 1.75rem",
          marginBottom: "2.5rem",
        }}
      >
        <Link
          href="/select-home"
          style={{
            fontSize: "0.78rem",
            color: "var(--warm-gray)",
            fontWeight: 500,
            display: "flex",
            alignItems: "center",
            gap: "0.35rem",
            marginTop: "0.35rem",
            textDecoration: "none",
          }}
          title="Switch home"
        >
          {/* Pin icon */}
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ color: "var(--warm-gray-light)", flexShrink: 0 }}
            aria-hidden="true"
          >
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <span
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {home.name}
          </span>
        </Link>
      </div>

      {/* Main nav */}
      <nav
        style={{
          flex: 1,
          padding: "0 0.75rem",
          overflow: "hidden",
        }}
        aria-label="Main navigation"
      >
        <p
          style={{
            fontSize: "0.65rem",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            color: "var(--warm-gray-light)",
            padding: "0 1rem",
            marginBottom: "0.75rem",
          }}
        >
          Menu
        </p>
        <SidebarNav variant="menu" />
      </nav>

      {/* Footer nav */}
      <footer
        style={{
          padding: "0 0.75rem",
          borderTop: "1px solid var(--cream-dark)",
          paddingTop: "1rem",
          marginTop: "0.5rem",
        }}
      >
        <SidebarNav variant="footer" />
      </footer>
    </aside>
  );
}
