# Phase 01: Foundation - Research

**Researched:** 2026-04-03
**Domain:** Next.js App Router + Better Auth + Drizzle ORM + Docker Compose + Tailwind CSS v4
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Signup form fields**
- D-01: Signup form has email and password fields only — no first/last name, no confirm password, no terms checkbox
- D-02: Minimum password requirement: 8 characters, no complexity rules

**Login form elements**
- D-03: Login form has email and password fields only — "Remember me" checkbox and "Forgot password?" link removed from the mockup
- D-04: JWT sessions persist by default via Better Auth — no manual "remember me" toggle needed

**Auth error display**
- D-05: Field-level validation errors display inline (red text below the relevant input field)
- D-06: General auth failures (wrong credentials) display as a banner above the form
- D-07: Login failure uses vague message ("Invalid email or password") — does not reveal whether the email exists

**Post-auth landing**
- D-08: After login/signup, user lands on a minimal welcome page at `/dashboard` showing "Welcome to Homey" with user email and logout button
- D-09: Welcome page uses the full Homey design system (cream background, grain overlay, palette, typography) — serves as end-to-end design system validation
- D-10: This page gets replaced by the real dashboard in Phase 4

### Claude's Discretion

- Docker Compose configuration details (service names, ports, health checks)
- Drizzle migration setup and auto-run strategy
- Better Auth configuration specifics (JWT expiry, session table schema)
- Trade category seed data content and seeding mechanism
- Tailwind CSS configuration and design token extraction from mockups
- Loading states during auth form submission
- Responsive breakpoint behavior on auth pages

### Deferred Ideas (OUT OF SCOPE)

None — discussion stayed within phase scope
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| INFR-01 | App deploys via Docker Compose (Next.js + PostgreSQL) | Docker Compose health check pattern; Next.js standalone output mode; pg_isready health check |
| INFR-02 | Database migrations run on startup via drizzle-kit migrate (not push) | Programmatic `migrate()` from `drizzle-orm/node-postgres/migrator`; startup script pattern |
| INFR-03 | Auth uses Better Auth with JWT session strategy and Drizzle adapter | Better Auth `betterAuth()` + `drizzleAdapter(db, { provider: "pg" })`; session cookie defaults |
| INFR-04 | Trade categories are seeded in the database on first run | Seed script invoked after `migrate()` using `db.insert().onConflictDoNothing()` |
| AUTH-01 | User can sign up with email and password (no name fields, no terms checkbox) | Better Auth `emailAndPassword: { enabled: true, minPasswordLength: 8 }`; `authClient.signUp.email()` |
| AUTH-02 | User can log in and stay logged in across browser refresh (JWT session) | Better Auth cookie-based sessions; `getSessionCookie()` in middleware; 7-day default expiry |
| AUTH-03 | User can log out from any page | `authClient.signOut()` client-side; middleware redirect to `/login` |
| UI-02 | Design uses the Homey palette: cream, sage, terracotta, charcoal, warm gray | CSS custom properties in `globals.css`; `@theme` block for Tailwind utility generation |
| UI-03 | Typography: DM Serif Display for headings, Plus Jakarta Sans for body | `next/font/google` for self-hosted fonts; CSS variable injection via layout `className` |
| UI-05 | Authenticated pages use sidebar layout; auth pages use centered card layout | Route group `(auth)` for card layout, `(app)` for sidebar layout — sidebar built in later phases |
</phase_requirements>

---

## Summary

Phase 1 establishes the complete foundation that all subsequent phases depend on: Docker infrastructure, database schema and migrations, authentication, and the design system. The stack is fully decided (CLAUDE.md is the authoritative source), so this research focuses on exact configuration patterns, integration gotchas, and the correct sequencing of tasks.

Better Auth 1.5.6 with Drizzle adapter is the auth layer. It generates its own schema tables (user, session, account, verification) via `npx auth@latest generate`, which must be merged into the app's Drizzle schema before running `drizzle-kit generate`. Migrations run programmatically at startup via `drizzle-orm/node-postgres/migrator` — never via `drizzle-kit push`. The Docker Compose file uses `pg_isready` health checks and `depends_on: condition: service_healthy` to guarantee Postgres is ready before the app container starts.

Tailwind CSS v4 uses CSS-first configuration: no `tailwind.config.js`. Design tokens from the mockups go into `@theme` blocks in `globals.css`. Fonts are loaded via `next/font/google` and injected as CSS variables. Auth pages use a Next.js route group `(auth)` with a layout that applies the centered card chrome; the placeholder `/dashboard` uses the same centered layout for Phase 1.

**Primary recommendation:** Follow the task sequence — Docker Compose + DB first, then Better Auth schema generation + migrations, then auth pages, then welcome page. Each step has hard dependencies on the previous one.

---

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| next | 16.2.2 | Full-stack React framework, App Router | Required by CLAUDE.md; React 19 peer; Turbopack default |
| react / react-dom | 19.2.4 | UI runtime | Required peer for Next.js 16 |
| typescript | bundled | Type safety | Next.js 16 ships with stable typed routes |
| better-auth | 1.5.6 | Email+password auth, sessions, Drizzle adapter | Auth.js team joined Better Auth Sept 2025; CLAUDE.md decision |
| drizzle-orm | 0.45.2 | Type-safe ORM, schema-as-code | CLAUDE.md decision; zero deps; readable SQL |
| drizzle-kit | 0.31.10 | Migration generation and apply CLI | Must stay in sync with drizzle-orm version |
| pg (node-postgres) | 8.20.0 | PostgreSQL driver | CLAUDE.md: `drizzle-orm/node-postgres` + `Pool` |
| tailwindcss | 4.2.2 | Utility-first CSS (v4 CSS-first config) | CLAUDE.md; v4 stable Jan 2025; no config.js needed |
| @tailwindcss/postcss | 4.2.2 | PostCSS plugin for Tailwind v4 | Replaces old `tailwindcss` PostCSS plugin |
| zod | 4.3.6 | Schema validation for Server Actions | CLAUDE.md; validates form data before DB write |
| bcryptjs | 3.0.3 | Password hashing (pure JS) | CLAUDE.md: no native bindings = safe in Docker Alpine |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @types/pg | 8.20.0 | TypeScript types for pg | Dev dependency alongside pg |
| @types/bcryptjs | 3.0.0 | TypeScript types for bcryptjs | Dev dependency |
| @types/node | latest | Node types | Dev dependency |

### Alternatives Considered

Per CLAUDE.md, all alternatives already evaluated. These are locked:

| Instead of | Could Use | Decision |
|------------|-----------|----------|
| better-auth | next-auth v5 | Better Auth; NextAuth v5 stayed in beta |
| drizzle-orm/node-postgres + pg | postgres.js | node-postgres conventional for Docker/Node.js |
| bcryptjs | bcrypt (native) | bcryptjs; no native binding compilation in Docker |

**Installation (packages not yet installed — greenfield project):**

```bash
npm install next@16.2.2 react@19.2.4 react-dom@19.2.4
npm install better-auth@1.5.6 drizzle-orm@0.45.2 pg@8.20.0
npm install bcryptjs@3.0.3 zod@4.3.6
npm install tailwindcss@4.2.2 @tailwindcss/postcss@4.2.2
npm install --save-dev drizzle-kit@0.31.10 @types/pg@8.20.0 @types/bcryptjs@3.0.0 typescript
```

---

## Architecture Patterns

### Recommended Project Structure

```
homey/
├── app/
│   ├── (auth)/                  # Route group: centered card layout
│   │   ├── layout.tsx           # Auth chrome (cream bg, grain overlay, orbs)
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── signup/
│   │       └── page.tsx
│   ├── (app)/                   # Route group: sidebar layout (Phase 2+)
│   │   └── dashboard/
│   │       └── page.tsx         # Phase 1 placeholder welcome page
│   ├── api/
│   │   └── auth/
│   │       └── [...all]/
│   │           └── route.ts     # Better Auth handler
│   ├── globals.css              # @import "tailwindcss"; @theme; CSS vars
│   └── layout.tsx               # Root layout (fonts, html/body)
├── lib/
│   ├── auth.ts                  # betterAuth() server instance
│   ├── auth-client.ts           # createAuthClient() browser instance
│   └── db/
│       ├── index.ts             # Drizzle db instance (Pool + drizzle())
│       ├── schema.ts            # App schema + Better Auth generated schema
│       └── seed.ts              # Trade category seed (called after migrate)
├── middleware.ts                 # Route protection via getSessionCookie()
├── scripts/
│   └── migrate.ts               # Programmatic migrate() + seed() entrypoint
├── drizzle/                     # Generated migration SQL files
├── drizzle.config.ts            # drizzle-kit config
├── docker-compose.yml
├── Dockerfile
├── .env                         # BETTER_AUTH_SECRET, DATABASE_URL, BETTER_AUTH_URL
└── next.config.ts
```

### Pattern 1: Better Auth Server Configuration

**What:** Configure the Better Auth server instance with Drizzle adapter, email+password, and session settings.

**When to use:** Once, in `lib/auth.ts`. All server-side auth (Server Components, Server Actions, middleware) imports from here.

```typescript
// lib/auth.ts
// Source: https://better-auth.com/docs/installation + https://better-auth.com/docs/adapters/drizzle
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./db/index";
import * as schema from "./db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: schema, // pass full schema so adapter finds its tables
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,    // D-02: 8 chars minimum
    requireEmailVerification: false, // self-hosted, no email infra
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days (D-04: persists by default)
    updateAge: 60 * 60 * 24,      // refresh expiry daily
  },
  secret: process.env.BETTER_AUTH_SECRET!,
  baseURL: process.env.BETTER_AUTH_URL!, // e.g. http://localhost:3000
  trustedOrigins: [process.env.BETTER_AUTH_URL!],
});
```

### Pattern 2: Better Auth Route Handler (App Router)

**What:** Mount Better Auth's request handler at `/api/auth/[...all]`.

**When to use:** Required for all auth API calls to work.

```typescript
// app/api/auth/[...all]/route.ts
// Source: https://better-auth.com/docs/installation
import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const { POST, GET } = toNextJsHandler(auth);
```

### Pattern 3: Better Auth Client (Browser)

**What:** The client instance used in Client Components for `signIn`, `signUp`, `signOut`.

**When to use:** In any `'use client'` component that handles auth actions.

```typescript
// lib/auth-client.ts
// Source: https://better-auth.com/docs/installation
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL!,
});

// Usage in a Client Component:
const { data, error } = await authClient.signIn.email({ email, password });
const { data, error } = await authClient.signUp.email({ email, password });
await authClient.signOut();
```

### Pattern 4: Next.js Middleware for Route Protection

**What:** Use `getSessionCookie()` (lightweight, no DB call) for fast middleware-level auth gating.

**When to use:** Protects `/dashboard` from unauthenticated access; redirects authenticated users away from `/login` and `/signup`.

```typescript
// middleware.ts
// Source: https://better-auth.com/docs/integrations/next (middleware example)
import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export async function middleware(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);
  const { pathname } = request.nextUrl;

  // Authenticated user hitting auth pages → send to dashboard
  if (sessionCookie && ["/login", "/signup"].includes(pathname)) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Unauthenticated user hitting protected routes → send to login
  if (!sessionCookie && pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/signup"],
};
```

### Pattern 5: Session Access in Server Components

**What:** Validate session server-side without a client round-trip.

**When to use:** In the `/dashboard` Server Component to get the user's email for display (D-08).

```typescript
// app/(app)/dashboard/page.tsx (Server Component)
// Source: https://better-auth.com/docs/integrations/next
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  return (
    // Welcome page UI — user email from session.user.email
    <p>{session.user.email}</p>
  );
}
```

### Pattern 6: Programmatic Migrations at Startup

**What:** Run all pending Drizzle migrations on app start via a startup script, never `drizzle-kit push`.

**When to use:** Docker Compose entrypoint calls this before `next start`. INFR-02 requirement.

```typescript
// scripts/migrate.ts
// Source: https://context7.com/drizzle-team/drizzle-orm/llms.txt
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import { seed } from "../lib/db/seed";

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle(pool);

  console.log("Running migrations...");
  await migrate(db, { migrationsFolder: "./drizzle" });
  console.log("Migrations complete.");

  await seed(db);

  await pool.end();
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
```

### Pattern 7: Docker Compose with Health Check

**What:** Postgres health check using `pg_isready` inside the container; app service waits for `service_healthy`.

**When to use:** Required so the app doesn't start before Postgres accepts connections. INFR-01.

```yaml
# docker-compose.yml
services:
  db:
    image: postgres:17-alpine
    restart: unless-stopped
    environment:
      POSTGRES_USER: homey
      POSTGRES_PASSWORD: homey
      POSTGRES_DB: homey
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "homey", "-d", "homey"]
      interval: 5s
      timeout: 5s
      retries: 10
      start_period: 10s   # give Postgres time to init on first run

  app:
    build: .
    restart: unless-stopped
    ports:
      - "3000:3000"
    depends_on:
      db:
        condition: service_healthy
    environment:
      DATABASE_URL: postgresql://homey:homey@db:5432/homey
      BETTER_AUTH_SECRET: ${BETTER_AUTH_SECRET}
      BETTER_AUTH_URL: ${BETTER_AUTH_URL:-http://localhost:3000}
      NEXT_PUBLIC_BETTER_AUTH_URL: ${BETTER_AUTH_URL:-http://localhost:3000}
    command: ["node", "scripts/migrate.js", "&&", "node", ".next/standalone/server.js"]

volumes:
  pgdata:
```

### Pattern 8: Tailwind v4 CSS Configuration

**What:** CSS-first config — design tokens go in `@theme` blocks, color CSS vars go in `:root`. No `tailwind.config.js`.

**When to use:** In `app/globals.css`. All Tailwind utilities are generated from this.

```css
/* app/globals.css */
/* Source: https://github.com/tailwindlabs/tailwindcss.com/blob/main/src/blog/tailwindcss-v4/index.mdx */
@import "tailwindcss";

/* Homey brand colors — available as CSS variables AND Tailwind utilities */
@theme {
  --color-cream: #FBF8F3;
  --color-cream-dark: #F3EDE4;
  --color-sage: #7C9A82;
  --color-sage-light: #E8F0E9;
  --color-sage-deep: #5A7D62;
  --color-terracotta: #C67B5C;
  --color-terracotta-light: #F2DDD3;
  --color-charcoal: #2D3436;
  --color-warm-gray: #8B8680;
  --color-warm-gray-light: #B5B0A9;
  --color-destructive: #C0392B;

  /* Font families (must match CSS var names injected by next/font) */
  --font-serif: var(--font-dm-serif-display), serif;
  --font-sans: var(--font-plus-jakarta-sans), sans-serif;
}

/* Raw CSS vars needed for rgba() usage in shadows and overlays */
:root {
  --cream: #FBF8F3;
  --cream-dark: #F3EDE4;
  --sage: #7C9A82;
  --sage-light: #E8F0E9;
  --sage-deep: #5A7D62;
  --terracotta: #C67B5C;
  --terracotta-light: #F2DDD3;
  --charcoal: #2D3436;
  --warm-gray: #8B8680;
  --warm-gray-light: #B5B0A9;
  --white: #FFFFFF;
  --destructive: #C0392B;
}
```

**Critical detail:** Tailwind v4 generates utilities like `bg-cream`, `text-sage-deep`, `border-cream-dark` automatically from `@theme` entries. The `:root` block provides the raw CSS variables for `rgba()` usage in `box-shadow` values that cannot use Tailwind utilities.

### Pattern 9: Google Fonts via next/font

**What:** Load DM Serif Display and Plus Jakarta Sans as CSS variables, self-hosted by Next.js.

**When to use:** In `app/layout.tsx`. The variable names must match what `@theme` expects.

```typescript
// app/layout.tsx
// Source: https://github.com/vercel/next.js/blob/canary/docs/01-app/03-api-reference/02-components/font.mdx
import { DM_Serif_Display, Plus_Jakarta_Sans } from "next/font/google";

const dmSerifDisplay = DM_Serif_Display({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-dm-serif-display",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-plus-jakarta-sans",
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${dmSerifDisplay.variable} ${plusJakartaSans.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
```

### Pattern 10: Better Auth Schema Generation Workflow

**What:** Generate Better Auth's required Drizzle schema tables, merge with app schema, generate migration SQL.

**When to use:** One-time during Phase 1 setup. Must be done before any migration can run.

```bash
# 1. Configure auth.ts with Drizzle adapter (no schema yet)
# 2. Generate Better Auth's schema into a file
npx auth@latest generate --output lib/db/auth-schema.ts

# 3. Import auth-schema in lib/db/schema.ts alongside app tables
# 4. Generate the migration SQL
npx drizzle-kit generate

# 5. Inspect drizzle/ folder — migration SQL should be there
# 6. The startup script applies it: node scripts/migrate.js
```

**Gotcha:** `npx auth@latest generate` creates a Drizzle schema file. This file must be imported in your main `schema.ts`. If the adapter receives the full merged schema, it finds its tables automatically without manual table name mapping.

### Anti-Patterns to Avoid

- **Using `drizzle-kit push`:** Skips migration history, breaks reproducible deployments. INFR-02 explicitly forbids it.
- **Using `drizzle-kit migrate` in the Dockerfile CMD directly:** drizzle-kit is a dev dependency. The startup script should use the programmatic `migrate()` function from `drizzle-orm/node-postgres/migrator` instead, which works without devDependencies.
- **Calling `auth.api.getSession()` in middleware:** This makes a database call on every request. Use `getSessionCookie()` (no DB call) in middleware and `auth.api.getSession()` only in page/action handlers.
- **Forgetting `start_period` in health check:** Without it, PostgreSQL initializing its data directory on first run exhausts retries before it's ready.
- **Client component calling `auth.api.getSession()`:** This is server-only. Client components use `authClient.useSession()` hook instead.
- **Mixing CSS var naming:** Tailwind v4 `@theme` entries generate utilities named after the CSS variable key. `--color-sage-deep` → `bg-sage-deep`. If you name them inconsistently with the mockup names, Tailwind classes won't match the design.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Password hashing | Custom hash function | `bcryptjs` (Better Auth handles internally) | bcrypt has specific salt round + timing attack considerations |
| Session token generation | Random string generator | Better Auth session manager | Secure token entropy, expiry, rotation, cookie attributes |
| Route protection | Manual cookie parsing in every layout | Next.js `middleware.ts` + `getSessionCookie()` | Single enforcement point, applied before render |
| DB migration tracking | Migration state table | Drizzle's `__drizzle_migrations` table (auto) | Drizzle tracks applied migrations; manual tracking duplicates state |
| CSRF protection | Custom CSRF tokens | Better Auth (handles via SameSite cookie) | Built-in; hand-rolled CSRF is error-prone |
| Font optimization | Manual font download + hosting | `next/font/google` | Zero layout shift, self-hosted, subset optimization |
| Grain overlay texture | Image file | Inline SVG `feTurbulence` via `body::before` | Already defined in mockup; no network request, no file to manage |

---

## Common Pitfalls

### Pitfall 1: Better Auth schema not imported into Drizzle schema

**What goes wrong:** Better Auth CLI generates a schema file, but it's never imported into the main `schema.ts`. The Drizzle adapter can't find its tables, resulting in runtime errors on first auth call.

**Why it happens:** Developers run `npx auth@latest generate` but treat the output as a standalone file rather than merging it.

**How to avoid:** `lib/db/schema.ts` must `export * from "./auth-schema"` (or inline the generated tables). The `drizzleAdapter(db, { provider: "pg", schema })` call must receive the merged schema.

**Warning signs:** `Error: Table "user" not found in schema` or similar at runtime.

### Pitfall 2: drizzle-kit in production image

**What goes wrong:** Dockerfile copies devDependencies or installs drizzle-kit in production, then the CMD runs `npx drizzle-kit migrate`. Works locally but adds 50MB+ to the image and creates dependency on a CLI flag that may change.

**Why it happens:** Startup script confusion between drizzle-kit CLI and the programmatic migrator.

**How to avoid:** The startup script uses `migrate(db, { migrationsFolder: "./drizzle" })` from `drizzle-orm/node-postgres/migrator`. This is a runtime dependency, not a dev dependency. Migration SQL files (`drizzle/*.sql`) are committed to the repo and copied into the image.

**Warning signs:** `drizzle-kit: command not found` in production container.

### Pitfall 3: BETTER_AUTH_SECRET missing or short

**What goes wrong:** Better Auth requires a secret of at least 32 characters. If the env var is missing or too short, session signing silently fails or throws a cryptographic error on first request.

**Why it happens:** `.env` example files often leave the value blank.

**How to avoid:** Generate with `openssl rand -base64 32`. Validate presence in `lib/auth.ts` with a startup check:

```typescript
if (!process.env.BETTER_AUTH_SECRET || process.env.BETTER_AUTH_SECRET.length < 32) {
  throw new Error("BETTER_AUTH_SECRET must be at least 32 characters");
}
```

**Warning signs:** Sessions not persisting across restarts; cryptographic errors in server logs.

### Pitfall 4: Tailwind v4 PostCSS config missing `@tailwindcss/postcss`

**What goes wrong:** Tailwind v4 requires the `@tailwindcss/postcss` plugin, not the old `tailwindcss` PostCSS entry. Using the wrong plugin causes CSS to not generate.

**Why it happens:** Most tutorials and boilerplates show v3 PostCSS config.

**How to avoid:** `postcss.config.mjs` must use `@tailwindcss/postcss`:

```js
export default {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};
```

**Warning signs:** No Tailwind utilities in the rendered CSS; styles appear unstyled.

### Pitfall 5: `redirect()` inside try/catch

**What goes wrong:** `redirect()` from `next/navigation` works by throwing a special error. If wrapped in try/catch, the catch block swallows it and the redirect never happens.

**Why it happens:** Intuitive but wrong pattern — calling redirect inside an async function that has error handling.

**How to avoid:** Call `redirect()` outside of try/catch blocks, after successful operations:

```typescript
// Source: https://github.com/vercel/next.js/blob/canary/docs/01-app/02-guides/redirecting.mdx
'use server'
export async function loginAction(formData: FormData) {
  try {
    await authClient.signIn.email({ ... });
  } catch (err) {
    return { error: "..." };
  }
  redirect("/dashboard"); // OUTSIDE the try/catch
}
```

**Warning signs:** Redirect never fires; page stays on login after successful auth.

### Pitfall 6: `getSessionCookie()` vs `auth.api.getSession()` confusion

**What goes wrong:** Using `auth.api.getSession()` in middleware hits the database on every single request, massively degrading performance. Using `getSessionCookie()` in a Server Component doesn't validate the session signature properly.

**Why it happens:** Both functions appear to check auth status; the distinction isn't obvious.

**How to avoid:**
- **Middleware:** `getSessionCookie(request)` — fast, no DB, checks cookie presence only
- **Server Components / Server Actions:** `auth.api.getSession({ headers: await headers() })` — full DB validation, get user data

### Pitfall 7: Docker Postgres not ready before migration runs

**What goes wrong:** The app container starts, runs the migration script, but Postgres is still initializing. The migration throws a connection error and the container exits.

**Why it happens:** `depends_on: db` without `condition: service_healthy` only waits for the container to start, not for Postgres to accept connections.

**How to avoid:** Use `depends_on: db: condition: service_healthy` combined with a proper `healthcheck` using `pg_isready` on the db service. Add `start_period: 10s` for fresh volumes where Postgres initializes its data directory.

---

## Code Examples

### Complete Better Auth + Drizzle Integration

```typescript
// lib/db/index.ts
// Source: https://context7.com/drizzle-team/drizzle-orm/llms.txt
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL!,
});

export const db = drizzle(pool, { schema });
```

```typescript
// lib/db/seed.ts - Trade categories (INFR-04)
import { drizzle } from "drizzle-orm/node-postgres";
import { tradeCategories } from "./schema";

const TRADE_CATEGORIES = [
  "Electrician",
  "Plumber",
  "HVAC Technician",
  "Carpenter",
  "Painter",
  "Roofer",
  "Landscaper",
  "Pest Control",
  "General Contractor",
  "Locksmith",
  "Appliance Repair",
  "Cleaning Service",
  "Window & Glass",
  "Flooring",
  "Tiler",
  "Other",
];

export async function seed(db: ReturnType<typeof drizzle>) {
  console.log("Seeding trade categories...");
  const rows = TRADE_CATEGORIES.map((name) => ({ name }));
  await db.insert(tradeCategories).values(rows).onConflictDoNothing();
  console.log("Seed complete.");
}
```

### Auth Client Sign-In with Error Handling

```typescript
// In a 'use client' login component
// Source: https://better-auth.com/docs/concepts/client
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

async function handleLogin(email: string, password: string) {
  const { data, error } = await authClient.signIn.email({ email, password });

  if (error) {
    // D-07: Vague error, don't reveal if email exists
    setBannerError("Invalid email or password. Please try again.");
    return;
  }

  router.push("/dashboard");
}
```

### Drizzle Kit Configuration

```typescript
// drizzle.config.ts
// Source: https://context7.com/drizzle-team/drizzle-orm/llms.txt
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
  casing: "snake_case",
});
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| NextAuth (Auth.js) | Better Auth | Sept 2025 (team merge) | Better Auth is the active project; NextAuth enters maintenance mode |
| `tailwind.config.js` | CSS-first `@theme` in globals.css | Tailwind v4, Jan 2025 | No config file needed; design tokens auto-generate utilities |
| PostCSS `tailwindcss` plugin | `@tailwindcss/postcss` plugin | Tailwind v4, Jan 2025 | Old plugin breaks with v4 |
| `drizzle-kit push` | `drizzle-kit generate` + programmatic `migrate()` | Stable drizzle-kit practice | `push` skips history; `migrate` is reproducible |
| `next/font` with `tailwind.config.js` fontFamily | `next/font` CSS variable + `@theme` in CSS | Tailwind v4, Jan 2025 | Font variable injection works the same; theme registration moves to CSS |

**Deprecated/outdated:**
- `tailwind.config.js`: Not needed for v4. Still supported for v3 compatibility but generates a deprecation warning.
- `postcss-import`: No longer needed in Tailwind v4 (built-in import support).
- `next-auth` (v4 and v5 beta): Auth.js team joined Better Auth; new projects use `better-auth`.

---

## Open Questions

1. **Dockerfile multi-stage build strategy**
   - What we know: Next.js recommends `output: 'standalone'` for Docker; produces a minimal `.next/standalone/server.js`
   - What's unclear: Whether to use a multi-stage Alpine build or a single-stage Node.js 22 image
   - Recommendation: Multi-stage (builder + runner) is the standard pattern; runner uses `node:22-alpine` with standalone output

2. **Trade category seed idempotency**
   - What we know: `.onConflictDoNothing()` makes the seed safe to run multiple times
   - What's unclear: Exact `tradeCategories` table schema (name unique constraint needed)
   - Recommendation: Add `unique()` constraint on the `name` column in the schema

3. **`NEXT_PUBLIC_BETTER_AUTH_URL` vs `BETTER_AUTH_URL`**
   - What we know: `BETTER_AUTH_URL` is server-side; `createAuthClient({ baseURL })` needs a public env var
   - What's unclear: Whether Better Auth's client auto-detects the base URL in same-origin scenarios
   - Recommendation: Expose `NEXT_PUBLIC_BETTER_AUTH_URL` and pass it to `createAuthClient`; safer than relying on auto-detection in Docker

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Docker | INFR-01 Docker Compose | Yes | 28.3.3 | — |
| Node.js | Development, build | Yes | 22.19.0 | — |
| npm / npx | Package install, CLI tools | Yes | 10.9.3 | — |
| PostgreSQL client (`pg_isready`) | Health check verification | No (not installed on host) | — | pg_isready runs *inside* the Postgres container; host install not needed |

**Missing dependencies with no fallback:** None — all required tooling is available. `pg_isready` not being on the host is expected; it runs inside the `postgres:17-alpine` container via Docker's health check mechanism.

---

## Project Constraints (from CLAUDE.md)

The following directives from CLAUDE.md are authoritative and must be honored in all planning and implementation:

| Category | Directive |
|----------|-----------|
| Framework | Next.js 16.2.2 App Router — no Pages Router |
| Database | PostgreSQL 17 via Docker image — no other DB |
| ORM | Drizzle ORM 0.45.2 — no Prisma |
| Auth | Better Auth 1.5.6 — no NextAuth, no OAuth, no email verification |
| Auth strategy | Email + password only |
| Password hashing | bcryptjs 3.0.3 — no native bcrypt |
| CSS | Tailwind CSS 4.2.2 plain — no shadcn/ui, no other component library |
| Deployment | Docker Compose self-hosted — no Vercel, no cloud services |
| Migrations | `drizzle-kit migrate` (not `push`) for startup |
| Notifications | In-app only — no email infrastructure |
| Scope | Maintenance + contractors only — resist feature creep |
| Background jobs | None for MVP — no cron, no WebSockets |
| Component library | Hand-built from `.references/` HTML mockups |

---

## Sources

### Primary (HIGH confidence)

- Context7 `/websites/better-auth` — email+password config, drizzle adapter, session management, middleware pattern, client API, schema tables
- Context7 `/drizzle-team/drizzle-orm` — node-postgres Pool setup, programmatic migrate(), drizzle-kit CLI, defineConfig
- Context7 `/vercel/next.js` — App Router layout conventions, next/font/google, redirect(), Server Actions, middleware, standalone output
- Context7 `/tailwindlabs/tailwindcss.com` — v4 @theme directive, CSS-first config, @import "tailwindcss", PostCSS plugin
- npm registry (verified 2026-04-03): next@16.2.2, better-auth@1.5.6, drizzle-orm@0.45.2, drizzle-kit@0.31.10, pg@8.20.0, tailwindcss@4.2.2, @tailwindcss/postcss@4.2.2, zod@4.3.6, bcryptjs@3.0.3

### Secondary (MEDIUM confidence)

- [Better Auth installation docs](https://better-auth.com/docs/installation) — env vars, route handler, client setup
- [Better Auth Drizzle adapter docs](https://better-auth.com/docs/adapters/drizzle) — schema generation workflow
- Docker Compose health check docs — `pg_isready` pattern, `start_period`, `service_healthy` condition

### Tertiary (LOW confidence)

- None — all critical claims verified with primary sources

---

## Metadata

**Confidence breakdown:**

- Standard stack: HIGH — all versions verified against npm registry 2026-04-03
- Architecture patterns: HIGH — verified via Context7 official docs for all libraries
- Docker Compose patterns: HIGH — verified via official Docker docs + WebSearch
- Pitfalls: HIGH — derived from official docs (not opinions); each has a code-level explanation
- Trade category seed list: MEDIUM — content is Claude's discretion (no user requirement on specific trades), list is reasonable for MVP

**Research date:** 2026-04-03
**Valid until:** 2026-05-03 (stable stack; Better Auth is fast-moving but 1.5.6 is pinned)
