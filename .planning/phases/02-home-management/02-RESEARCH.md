# Phase 2: Home Management - Research

**Researched:** 2026-04-03
**Domain:** Next.js App Router layout architecture, Drizzle ORM schema design, Server Actions, cookie-based state tracking
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01:** After signup, user is auto-redirected to `/create-home` — no intermediate welcome page, no extra clicks
- **D-02:** Create-home page uses the centered card layout (same visual pattern as login/signup — floating orbs, grain overlay, gradient top border). Matches `create-home.html` mockup exactly.
- **D-03:** After creating their first home, user lands directly on that home's dashboard (inside the sidebar layout — fully in the app)
- **D-04:** The current placeholder welcome page at `/dashboard` is replaced by this flow
- **D-05:** Returning users always land on the home selector page after login, regardless of how many homes they have
- **D-06:** Home selector always appears, even with only 1 home — consistent experience, "Add new home" always visible
- **D-07:** Last-used home shows the "Active" badge (sage-light background, "Active" pill) from the mockup
- **D-08:** "Add new home" button navigates to the same `/create-home` page used for first-time setup — consistent, less code
- **D-09:** Full sidebar matching the dashboard mockup: Logo, home name (with pin icon), nav section (Dashboard, Tasks, Contractors, Records), footer section (Settings, Switch Home)
- **D-10:** All nav items are built in Phase 2, even though Tasks/Contractors/Records are empty-state shells
- **D-11:** Clicking the home name in the sidebar navigates to the home selector page (same as "Switch Home" in footer, but more discoverable)
- **D-12:** Empty-state list pages show a friendly centered message + subtle icon (e.g., "No tasks yet") — no action buttons, no "coming soon" language. Features come in Phase 3.
- **D-13:** Home editing is accessed from the Settings page under a "Manage Homes" section (aligns with SETT-02)
- **D-14:** Delete confirmation uses a modal dialog with type-to-confirm: user must type the home name to confirm. Warning text explains cascading delete (all tasks, contractors, records for that home are removed).
- **D-15:** Deleting the last/only home redirects user to the create-home page — the app always needs at least one home context

### Claude's Discretion

- Database schema design for `homes` table (columns, types, relations to user)
- How "last-used home" is tracked (DB column vs cookie/localStorage)
- Sidebar responsive behavior (collapse on mobile, hamburger menu, etc.)
- Exact empty-state icons and copy for Tasks/Contractors/Records pages
- Settings page layout and structure
- Form validation behavior on create/edit home
- Loading states during home creation/deletion

### Deferred Ideas (OUT OF SCOPE)

None — discussion stayed within phase scope
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| HOME-01 | User can create a home with name, address, and type (house/apartment/condo/other) | Drizzle `homes` schema + Zod validation + Server Action + create-home page |
| HOME-02 | New user is taken to "Create your first home" immediately after signup | proxy.ts update: detect zero-home users, redirect to `/create-home` |
| HOME-03 | User can have multiple homes | `homes` table with `userId` FK; no uniqueness constraint on name per user |
| HOME-04 | User can switch between homes via a dedicated home selector page (not a dropdown) | `/select-home` page with home-selector.html mockup; cookie to track active home |
| HOME-05 | User can edit home details (name, address, type) | Settings page "Manage Homes" section; edit Server Action |
| HOME-06 | User can delete a home with confirmation dialog (cascading delete of all associated data) | Type-to-confirm modal; delete Server Action; cascade via DB FK (future) or explicit delete now |
| UI-01 | All pages match the design system from HTML reference mockups (.references/) | Three mockups verified: home-selector.html, create-home.html, dashboard.html |
| UI-04 | App shell has 260px sidebar navigation with current home context | `(app)/layout.tsx` with Sidebar component; CSS var `--sidebar-w: 260px` |
| UI-06 | Simple list views for tasks, contractors, and service records (no filtering/sorting) | Empty-state shell pages at `/tasks`, `/contractors`, `/records` inside app layout |
</phase_requirements>

---

## Summary

Phase 2 builds the authenticated app shell — the permanent home for all feature work in Phases 3 and 4. The primary architectural deliverable is `app/(app)/layout.tsx`, which wraps every authenticated page in the 260px sidebar. Everything else in this phase (home CRUD, routing flow, selector page, empty shells) is scaffolding that hangs off that layout.

The most nuanced implementation challenge is the **routing state machine**: three distinct page zones exist simultaneously — the pre-app-shell centered-card zone (`/create-home`, `/select-home`), the in-app sidebar zone (`/dashboard`, `/tasks`, `/contractors`, `/records`, `/settings`), and the auth zone (`/login`, `/signup`). The proxy.ts file is the gatekeeper between these zones and must be expanded to handle home-count-aware redirects.

**Active home tracking** is best done via an HTTP cookie (name: `homey_active_home`, value: the home UUID). This is readable in both Server Components (via `cookies()` from `next/headers`) and in the proxy function (via `getSessionCookie`-like cookie access). A DB `lastUsedAt` column on the `homes` table is a suitable secondary signal for "most recently used" but the cookie is the source of truth for the current request.

**Primary recommendation:** Build the `(app)/layout.tsx` sidebar shell first (Wave 1), then the `homes` schema + CRUD actions (Wave 2), then the routing flow and pages (Wave 3), then empty-state shells (Wave 4).

---

## Standard Stack

All packages are **already installed** in `package.json`. No new installs required for this phase.

### Core (already installed)

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| drizzle-orm | 0.45.2 | `homes` table schema, queries, cascade | Already used for auth tables; `pgTable` + `text` FK pattern established |
| drizzle-kit | 0.31.10 | Migration generation for new `homes` table | Already configured; `drizzle-kit generate` + `drizzle-kit migrate` |
| better-auth | 1.5.6 | `auth.api.getSession()` in layouts/pages | Already configured; `headers()` pattern established in `dashboard/page.tsx` |
| zod | 4.3.6 | Validate create/edit home Server Action inputs | Already in dependencies; validates name/address/type before DB write |
| next | 16.2.2 | App Router layout nesting, Server Actions, cookies API, redirect | Project framework |
| tailwindcss | 4.2.2 | Sidebar layout, all UI components | Already configured with design tokens in `globals.css` |

### Supporting (already installed)

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| pg | 8.20.0 | PostgreSQL driver for `db` instance | Used by existing Drizzle setup; no changes needed |
| react | 19.2.4 | Client Components for sidebar active state, modal dialog, type-to-confirm | Only for interactive UI parts |

### No New Installs

This phase requires zero new npm packages. Every required capability (schema, auth, validation, routing, styling) is already present.

---

## Architecture Patterns

### Recommended Project Structure

```
app/
├── (auth)/
│   ├── layout.tsx            # Existing — centered card, orbs
│   ├── login/page.tsx        # Existing
│   └── signup/page.tsx       # Existing
├── (pre-app)/                # NEW route group — centered card, no sidebar
│   ├── layout.tsx            # Reuse (auth)/layout.tsx visual pattern
│   ├── create-home/page.tsx  # NEW — create first home OR add new home
│   └── select-home/page.tsx  # NEW — home selector (returning users)
├── (app)/                    # Authenticated + home-selected zone
│   ├── layout.tsx            # NEW — sidebar shell, auth guard, home guard
│   ├── dashboard/page.tsx    # REPLACE current placeholder
│   ├── tasks/page.tsx        # NEW — empty state
│   ├── contractors/page.tsx  # NEW — empty state
│   ├── records/page.tsx      # NEW — empty state
│   └── settings/page.tsx     # NEW — manage homes section
├── layout.tsx                # Existing root layout
├── globals.css               # Existing design tokens
└── page.tsx                  # Existing root redirect

lib/
├── db/
│   ├── schema.ts             # EXTEND — add homes table + homeType enum
│   ├── auth-schema.ts        # Existing — unchanged
│   ├── index.ts              # Existing — unchanged
│   └── seed.ts               # Existing — unchanged
├── actions/
│   └── homes.ts              # NEW — createHome, updateHome, deleteHome Server Actions
├── auth.ts                   # Existing — unchanged
└── auth-client.ts            # Existing — unchanged

components/
├── sidebar/
│   ├── Sidebar.tsx           # NEW — full sidebar matching dashboard.html
│   └── SidebarNav.tsx        # NEW — nav items with active state detection
├── homes/
│   ├── HomeTypeGrid.tsx      # NEW — 4-column radio grid for home type selection
│   └── DeleteHomeModal.tsx   # NEW — type-to-confirm delete modal
└── ui/
    └── BackgroundOrbs.tsx    # NEW — extract reusable orb pattern from (auth)/layout.tsx

proxy.ts                      # EXPAND — home-count-aware routing logic
migrations/                   # Auto-generated by drizzle-kit
```

### Pattern 1: Homes Table Schema

**What:** Drizzle `pgTable` definition for `homes` with `text` FK to `user.id` (matching Better Auth's `text` ID type), a `pgEnum` for home type, and a `lastUsedAt` timestamp for "Active" badge detection.

**When to use:** Wave 2 — before any CRUD actions are written.

```typescript
// Source: https://github.com/drizzle-team/drizzle-orm-docs/blob/main/src/content/docs/seed-overview.mdx
// lib/db/schema.ts
import { pgTable, uuid, varchar, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { user } from "./auth-schema";

export const homeTypeEnum = pgEnum("home_type", ["house", "apartment", "condo", "other"]);

export const homes = pgTable("homes", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 100 }).notNull(),
  address: varchar("address", { length: 300 }),
  type: homeTypeEnum("type").notNull().default("house"),
  lastUsedAt: timestamp("last_used_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Home = typeof homes.$inferSelect;
export type NewHome = typeof homes.$inferInsert;
```

**Key decisions:**
- `userId` is `text` (not `uuid`) — must match Better Auth's `user.id` which is `text("id")` per `auth-schema.ts`
- `address` is nullable — per mockup it's an optional field
- `lastUsedAt` tracks which home was selected most recently — used to show "Active" badge on selector page
- `homeTypeEnum` produces a Postgres enum type — generates clean DDL and validates at DB level

### Pattern 2: App Layout with Auth + Home Guard

**What:** `app/(app)/layout.tsx` reads session and active home cookie server-side. Redirects unauthenticated users to `/login`. Redirects users with no homes to `/create-home`. Passes home data to the Sidebar as props.

**When to use:** This is the foundational piece — built first in Wave 1.

```typescript
// Source: https://github.com/better-auth/better-auth/blob/main/docs/content/docs/integrations/next.mdx
// app/(app)/layout.tsx
import { redirect } from "next/navigation";
import { headers, cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { homes } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { Sidebar } from "@/components/sidebar/Sidebar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    redirect("/login");
  }

  const userHomes = await db
    .select()
    .from(homes)
    .where(eq(homes.userId, session.user.id))
    .orderBy(homes.createdAt);

  if (userHomes.length === 0) {
    redirect("/create-home");
  }

  // Resolve active home: prefer cookie, fall back to most recently used, then first
  const cookieStore = await cookies();
  const activeHomeId = cookieStore.get("homey_active_home")?.value;
  const activeHome =
    userHomes.find((h) => h.id === activeHomeId) ??
    userHomes.sort((a, b) =>
      (b.lastUsedAt?.getTime() ?? 0) - (a.lastUsedAt?.getTime() ?? 0)
    )[0];

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar home={activeHome} />
      <main style={{ marginLeft: "var(--sidebar-w)", flex: 1, position: "relative", zIndex: 1 }}>
        {children}
      </main>
    </div>
  );
}
```

### Pattern 3: Server Actions for Home CRUD

**What:** Server Actions in `lib/actions/homes.ts` handle create, update, delete. Each action validates with Zod, calls Drizzle, then `revalidatePath` and `redirect`.

**When to use:** Wave 2 — after schema is migrated.

```typescript
// Source: https://github.com/vercel/next.js/blob/canary/docs/01-app/01-getting-started/07-mutating-data.mdx
// lib/actions/homes.ts
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { homes } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod/v4";

const homeSchema = z.object({
  name: z.string().min(1).max(100),
  address: z.string().max(300).optional(),
  type: z.enum(["house", "apartment", "condo", "other"]),
});

export async function createHome(formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const parsed = homeSchema.safeParse({
    name: formData.get("name"),
    address: formData.get("address") || undefined,
    type: formData.get("type"),
  });
  if (!parsed.success) {
    // Return error state — use useFormState or throw with structured data
    return { error: parsed.error.flatten() };
  }

  const [created] = await db
    .insert(homes)
    .values({ ...parsed.data, userId: session.user.id, lastUsedAt: new Date() })
    .returning({ id: homes.id });

  // Set active home cookie
  const cookieStore = await cookies();
  cookieStore.set("homey_active_home", created.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function deleteHome(homeId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  await db.delete(homes).where(
    and(eq(homes.id, homeId), eq(homes.userId, session.user.id))
  );

  // Clear active home cookie if it pointed to the deleted home
  const cookieStore = await cookies();
  if (cookieStore.get("homey_active_home")?.value === homeId) {
    cookieStore.delete("homey_active_home");
  }

  // Check if user has remaining homes
  const remaining = await db.select().from(homes).where(eq(homes.userId, session.user.id));
  revalidatePath("/");

  if (remaining.length === 0) {
    redirect("/create-home");
  } else {
    redirect("/select-home");
  }
}
```

**Important:** Zod v4 uses `z.enum(["a","b"])` directly (not `z.union`). The import path for Zod v4 is `"zod/v4"` — verify this matches the installed version (4.3.6).

### Pattern 4: Proxy.ts Home-Aware Routing

**What:** Expand the existing `proxy.ts` to cover `/create-home`, `/select-home`, and all `(app)` routes. The proxy reads the session cookie (fast, no DB) to gate authentication. Home-count checks are done in the layout (DB call), not the proxy.

**When to use:** Wave 3 — after pages are created.

```typescript
// proxy.ts — expanded routing rules
import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export async function proxy(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);
  const { pathname } = request.nextUrl;

  const authPages = ["/login", "/signup"];
  const preAppPages = ["/create-home", "/select-home"];
  const appPages = ["/dashboard", "/tasks", "/contractors", "/records", "/settings"];

  const isAuthPage = authPages.some((p) => pathname === p);
  const isPreAppPage = preAppPages.some((p) => pathname.startsWith(p));
  const isAppPage = appPages.some((p) => pathname.startsWith(p));

  // Authenticated user on auth pages → go to select-home
  if (sessionCookie && isAuthPage) {
    return NextResponse.redirect(new URL("/select-home", request.url));
  }

  // Unauthenticated user on protected routes → login
  if (!sessionCookie && (isAppPage || isPreAppPage)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/tasks/:path*", "/contractors/:path*",
            "/records/:path*", "/settings/:path*", "/create-home",
            "/select-home", "/login", "/signup"],
};
```

**Note:** Home-count guard (redirect new users from app pages to `/create-home`) is handled in `(app)/layout.tsx`, not proxy.ts. Proxy only checks session existence — DB calls in middleware/proxy cause latency.

### Pattern 5: Active Home Cookie

**What:** An HTTP-only cookie `homey_active_home` stores the selected home's UUID. Set when user selects a home from the selector page or creates a new home. Read in `(app)/layout.tsx` to resolve the current home.

**Recommendation: Use cookie (not `lastUsedAt` DB column) as the primary active-home signal.** Reasons:
- Zero DB query overhead in proxy.ts (reads cookie, not DB)
- Immediate update on client without DB round-trip
- `lastUsedAt` in DB is a fallback for "most recently active" when cookie is missing (new browser, cleared cookies)

Cookie attributes:
- `httpOnly: true` — prevents XSS access
- `sameSite: "lax"` — safe for same-site navigation
- `path: "/"` — accessible across all routes
- No `maxAge` — session-scoped (cleared on browser close) is appropriate for "current session's selected home"

### Pattern 6: Select Home Page Flow

**What:** `/select-home` page shows all homes for the authenticated user. Clicking a home card: sets the active home cookie via a Server Action, updates `lastUsedAt` in DB, then redirects to `/dashboard`.

```typescript
// Pseudocode for selectHome Server Action
export async function selectHome(homeId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  // Verify ownership
  const home = await db.query.homes.findFirst({
    where: and(eq(homes.id, homeId), eq(homes.userId, session.user.id))
  });
  if (!home) redirect("/select-home");

  // Update lastUsedAt
  await db.update(homes)
    .set({ lastUsedAt: new Date() })
    .where(eq(homes.id, homeId));

  // Set cookie
  const cookieStore = await cookies();
  cookieStore.set("homey_active_home", homeId, { httpOnly: true, sameSite: "lax", path: "/" });

  revalidatePath("/dashboard");
  redirect("/dashboard");
}
```

### Anti-Patterns to Avoid

- **Storing active home in localStorage:** Not readable server-side; causes hydration mismatches in Server Components. Use HTTP cookie instead.
- **Home-count check in proxy.ts:** Proxy runs on every request; DB queries here add latency. Home guard belongs in the layout.
- **Using `redirect()` before `revalidatePath()`:** The docs explicitly state `revalidatePath` must come before `redirect` because `redirect` throws a control-flow exception that stops execution.
- **Cross-referencing `homes.userId` with `uuid` type:** User IDs in Better Auth are `text`, not `uuid`. If you define `userId` as `uuid()` in the homes table, Drizzle migrations will create a type mismatch. Use `text("user_id")`.
- **Using `pgEnum` without re-running migrations:** Adding a `pgEnum` to schema.ts requires `drizzle-kit generate` to produce the `CREATE TYPE` DDL before `ALTER TABLE`. Do not use `drizzle-kit push` — it can corrupt existing enum types in production.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Form validation on create/edit home | Custom validation logic | Zod `z.object().safeParse()` | Edge cases in string length, type enum values |
| Session check in every Server Action | Manual cookie parsing | `auth.api.getSession({ headers: await headers() })` | Already established pattern; handles session refresh |
| Cookie reading in Server Components | `document.cookie` parsing | `cookies()` from `next/headers` | Server-side API; document is not available in RSC |
| Active home resolution logic | Complex if/else chains | Established fallback chain: cookie → lastUsedAt → first | Already designed; just implement the three-tier fallback |
| Type-to-confirm delete | Custom state machine | React `useState` + string comparison in a Client Component modal | Simple controlled input comparison |

**Key insight:** The platform (Next.js cookies API + Drizzle) handles all the complexity here. The only custom logic is business rules (home ownership check, fallback resolution chain).

---

## Common Pitfalls

### Pitfall 1: Route Group Layout Duplication

**What goes wrong:** `app/(pre-app)/layout.tsx` duplicates the orb background from `app/(auth)/layout.tsx`, producing two nearly identical layout files that drift out of sync.

**Why it happens:** Route groups require their own layout.tsx, and the orb pattern is currently copy-pasted inline code.

**How to avoid:** Extract `components/ui/BackgroundOrbs.tsx` before building `(pre-app)/layout.tsx`. Both auth and pre-app layouts import the same component.

**Warning signs:** Editing one layout's orb sizes without updating the other.

### Pitfall 2: `userId` Type Mismatch (uuid vs text)

**What goes wrong:** Drizzle migration fails with `ERROR: foreign key constraint violation: column type mismatch` or TypeScript type errors when joining `homes` to `user`.

**Why it happens:** Developers reach for `uuid()` for all IDs. But Better Auth's `user.id` is `text("id")` (not uuid) per `auth-schema.ts`.

**How to avoid:** Always define `homes.userId` as `text("user_id").references(() => user.id)`.

**Warning signs:** TypeScript compiler showing `type 'string' is not assignable to type never` on join conditions.

### Pitfall 3: Stale Active Home Cookie After Delete

**What goes wrong:** User deletes their active home, cookie still points to deleted ID, `(app)/layout.tsx` fails to find the home, causes a silent render with wrong home context or a loop.

**Why it happens:** `deleteHome` Server Action removes the DB row but forgets to check/clear the cookie.

**How to avoid:** In `deleteHome`, always check `cookieStore.get("homey_active_home")?.value === homeId` and call `cookieStore.delete("homey_active_home")` if it matches.

**Warning signs:** User sees deleted home name in sidebar after deletion.

### Pitfall 4: `redirect()` Inside try/catch Swallows the Redirect

**What goes wrong:** `redirect()` called inside a `try/catch` block is caught by the catch clause, so the redirect never fires.

**Why it happens:** Next.js `redirect()` throws a special internal error (`NEXT_REDIRECT`) as its mechanism. Catching all errors also catches it.

**How to avoid:** Call `redirect()` outside of try/catch, or check for the redirect error type specifically. Move the redirect after the try/catch block.

**Warning signs:** Server Action completes without error but page never navigates.

### Pitfall 5: Sidebar Active State Desynchronizing on Navigation

**What goes wrong:** Sidebar nav item highlights don't update when navigating between pages because Sidebar is rendered once in the layout (server-side) and doesn't re-render on client navigation.

**Why it happens:** `app/(app)/layout.tsx` is a Server Component; it renders once per page load, not per navigation. `usePathname()` only works in Client Components.

**How to avoid:** Extract the nav item active-state detection into a `SidebarNav` Client Component that calls `usePathname()`. The outer `Sidebar` shell can remain a Server Component passing the home prop to its children.

**Warning signs:** Clicking "Tasks" highlights it initially but doesn't deselect when navigating elsewhere.

### Pitfall 6: Zod v4 Import Path

**What goes wrong:** `import { z } from "zod"` fails or produces type errors with zod@4.3.6.

**Why it happens:** Zod v4 changed its export structure. The canonical import is `from "zod/v4"`.

**How to avoid:** Use `import { z } from "zod/v4"` consistently across all Server Actions.

**Warning signs:** TypeScript error `Module '"zod"' has no exported member 'z'` or unexpected runtime validation behavior.

---

## Code Examples

Verified patterns from official sources:

### Drizzle: Insert with Returning

```typescript
// Source: https://github.com/drizzle-team/drizzle-orm-docs
const [created] = await db
  .insert(homes)
  .values({ name, address, type, userId: session.user.id })
  .returning({ id: homes.id });
```

### Drizzle: Cascade Delete via FK

```typescript
// Source: https://github.com/drizzle-team/drizzle-orm-docs/blob/main/src/content/docs/relations.mdx
// Schema — homes.userId references user.id with cascade
userId: text("user_id")
  .notNull()
  .references(() => user.id, { onDelete: "cascade" }),
```

For Phase 2, the `homes` table is the only new table. Downstream tables (tasks, contractors, records) will reference `homes.id` with cascade in Phase 3. For now, `deleteHome` in Phase 2 deletes only the home row — no cascade needed until Phase 3 adds child tables.

### Next.js: Read Cookie in Server Component

```typescript
// Source: https://github.com/vercel/next.js/blob/canary/docs/01-app/03-api-reference/03-file-conventions/layout.mdx
import { cookies } from 'next/headers'

export default async function AppLayout({ children }) {
  const cookieStore = await cookies()
  const activeHomeId = cookieStore.get('homey_active_home')?.value
  // ...
}
```

### Next.js: Set Cookie in Server Action

```typescript
// Source: https://github.com/vercel/next.js/blob/canary/docs/01-app/01-getting-started/07-mutating-data.mdx
'use server'
import { cookies } from 'next/headers'

export async function selectHome(homeId: string) {
  const cookieStore = await cookies()
  cookieStore.set('homey_active_home', homeId, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
  })
}
```

### Better Auth: Session in Server Component

```typescript
// Source: https://github.com/better-auth/better-auth/blob/main/docs/content/docs/integrations/next.mdx
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

const session = await auth.api.getSession({
  headers: await headers(),
});
```

### Sidebar Active Nav (Client Component)

```typescript
// Pattern: usePathname() in Client Component
"use client";
import { usePathname } from "next/navigation";

export function SidebarNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav>
      {items.map((item) => (
        <a
          key={item.href}
          href={item.href}
          data-active={pathname.startsWith(item.href)}
          className="nav-item"
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `useRouter().push()` for navigation after mutation | `redirect()` from `next/navigation` in Server Actions | Next.js App Router (2023) | Server-side redirect; no client round-trip |
| `getServerSideProps` for session check | `auth.api.getSession({ headers: await headers() })` in Server Components | Better Auth + Next.js 13+ | Collocated auth check; no prop drilling |
| `next-cookies` / js-cookie for cookie management | `cookies()` from `next/headers` in Server Actions | Next.js 13.4+ | Native, awaitable, type-safe |
| Middleware for all route protection including business logic | Proxy for auth-only; layout for business logic guards | Next.js 16.2 (proxy convention) | Better separation; no DB in hot path |

**Deprecated/outdated:**
- `getServerSideProps`: Not available in App Router — use async Server Components
- `middleware.ts`: Renamed to `proxy.ts` in Next.js 16.2 (already established in Phase 1)
- `NextAuth v4/v5`: Not used — project uses Better Auth (established in Phase 1)

---

## Visual Design Reference

Extracted from HTML mockups (HIGH confidence — direct mockup inspection):

### Sidebar Dimensions (from dashboard.html)
- Width: `--sidebar-w: 260px` (CSS variable)
- Topbar height: `--topbar-h: 72px` (CSS variable)
- Sidebar background: `var(--white)`, `border-right: 1px solid var(--cream-dark)`
- Logo: DM Serif Display 1.5rem, `padding: 0 1.75rem`, charcoal + sage accent
- Home name section: 0.78rem warm-gray, `padding: 0 1.75rem`, `margin-bottom: 2.5rem`
- Nav items: `padding: 0.7rem 1rem`, `border-radius: 12px`, hover: `bg-cream`, active: `bg-sage-light text-sage-deep font-600`
- Nav section label: 0.65rem, uppercase, letter-spacing 0.08em, `warm-gray-light`
- Footer: `border-top: 1px solid var(--cream-dark)`, nav items with 18px icons

### Home Selector Cards (from home-selector.html)
- Card: `border-radius: 24px`, white bg, `box-shadow: 0 4px 24px rgba(0,0,0,0.05)`
- Active card: `bg-sage-light`, `border-left: 4px solid var(--sage)`
- Active badge: `::after` pseudo-element, 0.62rem, uppercase, `color: sage-deep`, `bg: rgba(124,154,130,0.2)`
- Home icon: 52x52px, `border-radius: 16px`; house=terracotta-light/terracotta, condo=sage-light/sage-deep, apartment=cream-dark/warm-gray
- Type badge pill: 0.65rem, 600 weight, color matches icon scheme
- "Add new home" button: full-width, pill shape (border-radius 100px), sage outline, sage-deep text
- Staggered animation: `fadeSlideUp` with delays 0.35s / 0.45s / 0.55s per card

### Create Home Form (from create-home.html)
- Container: max-width 440px, centered
- Card: `border-radius: 24px`, gradient top border (sage → terracotta, 4px)
- Home type: 4-column radio grid, `grid-template-columns: repeat(4, 1fr)`, each option 1rem padding, sage active state
- Form inputs: `bg-cream`, `border: 1.5px solid var(--cream-dark)`, `border-radius: 14px`, focus: sage border + 3px rgba ring
- Submit button: full-width, charcoal pill, same hover pattern as auth pages

---

## Open Questions

1. **Zod v4 import path confirmation**
   - What we know: `zod@4.3.6` is installed; Zod v4 changed its export structure
   - What's unclear: Whether `"zod/v4"` or `"zod"` is correct for 4.3.6 — the import path changed between versions
   - Recommendation: Test with `import { z } from "zod"` first (zod 4.x may export from root); if TypeScript errors appear, switch to `"zod/v4"`

2. **`(pre-app)` route group URL structure**
   - What we know: Route groups don't affect URL paths in Next.js App Router
   - What's unclear: Whether `create-home` and `select-home` should live inside `(auth)` group (same visual pattern) or a separate `(pre-app)` group
   - Recommendation: Use a separate `(pre-app)` route group. The visual pattern is identical to `(auth)` but the semantic meaning differs — these pages are post-authentication. Keeping them separate makes the intent clear and prevents accidental auth guard inheritance.

3. **Settings page scope in Phase 2**
   - What we know: D-13 says home editing is in Settings under "Manage Homes". UI-01 requires matching reference mockup `settings.html`.
   - What's unclear: Whether Settings needs full implementation (account settings, password change) in Phase 2 or just the "Manage Homes" section
   - Recommendation: Build the Settings page structure (sidebar layout, settings.html design) with only the "Manage Homes" section functional. Account settings (SETT-01) are Phase 4.

---

## Environment Availability

Step 2.6: SKIPPED — This phase is purely code and schema changes. All external dependencies (PostgreSQL, Node.js, npm packages) were verified operational in Phase 1. No new external tools are introduced.

---

## Validation Architecture

Step 2.4: SKIPPED — `workflow.nyquist_validation` is explicitly `false` in `.planning/config.json`.

---

## Project Constraints (from CLAUDE.md)

All directives apply to Phase 2 implementation:

| Constraint | Application to Phase 2 |
|------------|------------------------|
| Next.js App Router only | All pages as Server Components; no Pages Router |
| PostgreSQL + Drizzle | `homes` table defined with `pgTable`; migrations via `drizzle-kit generate` + `migrate` |
| Better Auth (not NextAuth) | `auth.api.getSession({ headers: await headers() })` in all auth checks |
| Tailwind CSS v4 | Inline Tailwind utilities + design tokens; no `tailwind.config.js`; `@theme` block already set |
| No shadcn/ui | Hand-build all components from mockups using plain Tailwind |
| Docker Compose deployment | No Vercel-specific features; cookie `sameSite: "lax"` compatible with self-hosted |
| GSD workflow enforcement | All file changes via GSD phase execution |
| No bcrypt native | Not relevant to Phase 2 — no password work |

---

## Sources

### Primary (HIGH confidence)
- `/vercel/next.js` (Context7) — `cookies()` API, Server Actions with redirect, nested layouts, route groups, `revalidatePath`
- `/drizzle-team/drizzle-orm-docs` (Context7) — `pgTable`, FK with `onDelete: "cascade"`, `insert().returning()`, `select().where(eq())`
- `/better-auth/better-auth` (Context7) — `auth.api.getSession({ headers: await headers() })` pattern
- `app/(auth)/layout.tsx` (direct codebase read) — reusable orb background pattern
- `lib/db/auth-schema.ts` (direct codebase read) — `user.id` is `text` type, confirmed
- `.references/dashboard.html`, `.references/home-selector.html`, `.references/create-home.html` (direct mockup read) — exact CSS values, dimensions, animations

### Secondary (MEDIUM confidence)
- `proxy.ts` (direct codebase read) — existing routing pattern to extend
- `package.json` (direct codebase read) — all required packages already installed at correct versions

### Tertiary (LOW confidence)
- Zod v4 import path: assumed `"zod/v4"` based on v4 migration guide patterns — should be verified at implementation time

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all packages installed and verified; versions confirmed via npm and package.json
- Architecture: HIGH — patterns verified via Context7 official docs; existing codebase patterns confirmed
- Pitfalls: HIGH — derived from direct code inspection (auth-schema types, existing proxy pattern) and official docs
- Visual design: HIGH — directly read from HTML mockup files with exact values

**Research date:** 2026-04-03
**Valid until:** 2026-05-03 (stable stack; no fast-moving dependencies)
