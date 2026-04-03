# Pitfalls Research

**Domain:** Home management app — Next.js App Router + PostgreSQL + Drizzle + NextAuth + Docker Compose
**Researched:** 2026-04-03
**Confidence:** HIGH (verified via official docs, GitHub issues, and multiple community sources)

---

## Critical Pitfalls

### Pitfall 1: NextAuth Credentials Provider Returns Null Session with Database Strategy

**What goes wrong:**
After a successful credentials login (email + password), `auth()` returns `null` in Server Components despite a valid session cookie and a matching row in the database. This triggers redirect loops to the sign-in page and "No active session" errors throughout the app. This is a documented bug in NextAuth v5 (Auth.js) where the Drizzle adapter and App Router session retrieval interact incorrectly with the Credentials provider + database strategy combination.

**Why it happens:**
The Credentials provider was designed for JWT sessions, not database sessions. The `jwt` callback fires before the `session` callback, and when using a database strategy with Credentials, the session record creation path can diverge from what `auth()` expects when resolving from App Router Server Components.

**How to avoid:**
Use JWT strategy (not database strategy) for sessions when using the Credentials provider. This is the officially recommended path. JWT sessions work without database lookups per request, scale better for self-hosted single-user apps, and bypass the null-session bug entirely. The tradeoff — no per-request revocation — is acceptable for a self-hosted single-user deployment.

```typescript
// auth.ts — explicit JWT strategy
export const { handlers, signIn, signOut, auth } = NextAuth({
  session: { strategy: "jwt" },
  providers: [Credentials({ ... })],
})
```

**Warning signs:**
- `auth()` returns `null` in Server Components even while the user appears logged in client-side
- Redirect loops on protected routes after successful login
- Session works in Client Components (`useSession`) but not Server Components

**Phase to address:**
Foundation phase — auth setup. Get this right before building any protected routes.

---

### Pitfall 2: NextAuth Middleware Is Not a Security Boundary

**What goes wrong:**
Developers put `middleware.ts` at the route level and assume it protects Server Actions and Route Handlers. It does not. Middleware runs at the Edge for routing purposes only — it shapes responses and redirects. A direct POST to a Route Handler or Server Action bypasses middleware entirely.

**Why it happens:**
The middleware file looks like auth protection code, so it feels like a security layer. Next.js documentation says otherwise but this nuance is easy to miss.

**How to avoid:**
Call `auth()` (or `getServerSession()`) explicitly inside every Route Handler and Server Action that touches user data. Never rely solely on middleware for authorization. Middleware handles redirecting unauthenticated browsers — your data layer handles actual authorization.

```typescript
// Every Route Handler and Server Action must do this:
const session = await auth()
if (!session?.user) return new Response("Unauthorized", { status: 401 })
```

**Warning signs:**
- Auth check exists only in `middleware.ts`
- Route Handlers or Server Actions that query the database without calling `auth()`

**Phase to address:**
Foundation phase — establish the pattern before any feature work begins.

---

### Pitfall 3: Task Recurrence Breaks on Month-End Dates and DST Transitions

**What goes wrong:**
Monthly recurrence scheduled on the 31st silently skips February (no February 31 exists). "Every month from January 31" advances to March 3 (adding 28/29 days naively) instead of February 28/29. Yearly recurrence from February 29 breaks on non-leap years. DST transitions cause tasks that fire at a wall-clock time to drift by one hour twice a year.

**Why it happens:**
Developers store an interval in days (e.g., `interval_days: 30`) and compute next due date as `current_due + interval`. This is arithmetic on timestamps, not calendar logic. February has 28/29 days. DST adds/removes an hour. The naive math gives wrong answers.

**How to avoid:**
Never compute recurrence as "add N days". Use calendar-aware date arithmetic:
- For monthly: use `date-fns addMonths()` or `dayjs` — these handle end-of-month clamping correctly (January 31 + 1 month = February 28/29).
- Store recurrence rule semantically: `{ frequency: "monthly", day_of_month: 31, clamp: "last" }` — not just an interval.
- Store all due dates in UTC in the database; store the user's timezone separately for display.
- For DST: compute in the user's local timezone, then convert to UTC for storage — not the reverse.

```typescript
import { addMonths, addYears } from 'date-fns'
// Correct: addMonths handles end-of-month clamping
const nextDue = addMonths(currentDue, 1)
```

**Warning signs:**
- `next_due_date` is computed as `current_due + interval_days * 86400`
- No timezone column in the tasks or homes table
- No test cases for January 31, February 29 (leap year), December 31 recurrences

**Phase to address:**
Task recurrence phase — write recurrence calculation tests before the UI.

---

### Pitfall 4: Drizzle `drizzle-kit push` Used in Production

**What goes wrong:**
`drizzle-kit push` directly applies schema changes to the database, bypassing migration history. In development this is fine — in production it can silently drop columns, recreate tables, or destroy data when Drizzle calculates the diff between current schema and live DB.

**Why it happens:**
`push` is fast and convenient during local development. Developers copy the workflow to production without realizing push is destructive.

**How to avoid:**
Use `drizzle-kit generate` + `drizzle-kit migrate` exclusively for production. Add a startup script in Docker Compose that runs migrations on container start, never push. Gate this strictly in `package.json` scripts so "prod deploy" never accidentally calls push.

```yaml
# docker-compose.yml — run migrations on app start, never push
command: sh -c "npx drizzle-kit migrate && node server.js"
```

**Warning signs:**
- `package.json` deploy script calls `drizzle-kit push`
- No `migrations/` folder committed to version control
- Database schema applied manually after deployment

**Phase to address:**
Foundation phase — set up the migration workflow before any schema work.

---

### Pitfall 5: Cascading Delete Silently Removes More Than Expected

**What goes wrong:**
Deleting a home cascades to tasks, service records, and contractors. But if foreign keys are set to `ON DELETE CASCADE` without deliberate review of every dependent table, a home delete can silently wipe data the user thought belonged to other contexts. Worse: without indexes on foreign key columns in PostgreSQL, the cascade requires a full table scan on every child table, which becomes a noticeable pause as data grows.

**Why it happens:**
`CASCADE` is the easy answer when you want child rows to disappear with their parent. But it encodes an ownership assumption that needs to be explicit. PostgreSQL also does not automatically index foreign key columns — only primary keys get auto-indexed.

**How to avoid:**
Document the delete cascade graph before writing schema. For Homey the chain is: `homes → tasks → service_records`, `homes → contractors → service_records`. Verify this is intentional. Then add explicit indexes on all foreign key columns:

```typescript
// In Drizzle schema
export const tasks = pgTable('tasks', {
  id: uuid('id').primaryKey(),
  homeId: uuid('home_id').references(() => homes.id, { onDelete: 'cascade' }).notNull(),
}, (table) => ({
  homeIdIdx: index('tasks_home_id_idx').on(table.homeId),
}))
```

**Warning signs:**
- Foreign key columns without corresponding index definitions in schema
- No documented cascade graph before schema is written
- Cascade delete tested only in isolation, not as a multi-table transaction

**Phase to address:**
Foundation phase — schema design. Write the cascade graph in a comment block in the schema file.

---

### Pitfall 6: Next.js Docker Build Freezes `NEXT_PUBLIC_` Variables at Build Time

**What goes wrong:**
Environment variables prefixed `NEXT_PUBLIC_` are inlined into the JavaScript bundle at build time. If you build the Docker image once and inject `NEXT_PUBLIC_API_URL` at runtime via Docker Compose `environment:`, the runtime value is ignored — the bundle already has the build-time value baked in.

**Why it happens:**
This is a fundamental Next.js behavior: `NEXT_PUBLIC_` variables are build-time constants by design (client-side bundles can't read server env at runtime). Developers expect Docker Compose `environment:` to override everything.

**How to avoid:**
For Homey (self-hosted, single environment), build the image with the correct values set. Do not rely on `NEXT_PUBLIC_` variables for values that change between environments. Use server-side environment variables (no `NEXT_PUBLIC_` prefix) for sensitive config — these are runtime-safe in Server Components. Document which variables are build-time vs runtime in the `.env.example`.

**Warning signs:**
- `NEXT_PUBLIC_` variables in Docker Compose `environment:` block that differ from build-time `.env`
- API URL shows wrong value in browser despite correct Docker Compose config

**Phase to address:**
Foundation phase — Docker Compose and environment variable setup.

---

### Pitfall 7: `depends_on` Without Health Checks Causes Race Condition on Startup

**What goes wrong:**
Docker Compose's `depends_on: postgres` only waits for the PostgreSQL container to start — not for Postgres to be ready to accept connections. The Next.js container starts, tries to run migrations, and fails with `ECONNREFUSED` or `FATAL: the database system is starting up` because Postgres hasn't finished initializing.

**Why it happens:**
`depends_on` is a container lifecycle dependency, not a service readiness dependency. Container starts != service ready.

**How to avoid:**
Use `depends_on` with `condition: service_healthy` and add a `healthcheck` to the Postgres service:

```yaml
postgres:
  image: postgres:16
  healthcheck:
    test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]
    interval: 5s
    timeout: 5s
    retries: 5
    start_period: 10s

app:
  depends_on:
    postgres:
      condition: service_healthy
```

**Warning signs:**
- Intermittent startup failures that go away on `docker compose up` retry
- Migration step fails on first boot but works on second boot
- `depends_on` without `condition: service_healthy`

**Phase to address:**
Foundation phase — Docker Compose setup.

---

### Pitfall 8: SessionProvider Placed in a Server Component

**What goes wrong:**
`SessionProvider` from `next-auth/react` is a client-side React context provider. Placing it in a Server Component (any file without `'use client'` at the top) crashes with a cryptic error. Similarly, `useSession()` used in a Server Component throws `useSession must be used within a SessionProvider`.

**Why it happens:**
App Router defaults everything to Server Components. `SessionProvider` looks like a layout wrapper and gets placed in `layout.tsx` without adding `'use client'`. Or developers mix client hooks with server data fetching patterns without understanding the boundary.

**How to avoid:**
Wrap `SessionProvider` in a dedicated `providers.tsx` client component and import that into the root `layout.tsx`. Never use `useSession()` in Server Components — use `auth()` instead.

```typescript
// app/providers.tsx
'use client'
import { SessionProvider } from 'next-auth/react'
export function Providers({ children }) {
  return <SessionProvider>{children}</SessionProvider>
}

// app/layout.tsx (Server Component — no 'use client')
import { Providers } from './providers'
export default function RootLayout({ children }) {
  return <html><body><Providers>{children}</Providers></body></html>
}
```

**Warning signs:**
- `useSession` called in a file without `'use client'`
- `SessionProvider` in `layout.tsx` without a client wrapper
- "must be used within a SessionProvider" errors in the browser console

**Phase to address:**
Foundation phase — auth setup.

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Storing recurrence as `interval_days` integer | Simple schema | Month-end and DST bugs; requires schema migration to fix | Never — use semantic recurrence from day one |
| Skipping indexes on foreign key columns | Less verbose schema | Full table scans on cascade deletes and joins | Never for production schema |
| Using `drizzle-kit push` in Docker Compose | Faster iteration in dev | Risk of data destruction in production | Dev only — never in production Compose file |
| Relying on middleware for all auth checks | Less boilerplate per route | Route Handlers and Server Actions are unprotected | Never — always add `auth()` call in data layer |
| Single `.env` file for all environments | Simple config | Build-time variable freeze breaks Docker portability | Acceptable for truly single-environment self-hosted deploy |
| Computing next due date as `+interval days` | One line of code | Breaks on month-end, DST, leap years | Never — use `date-fns addMonths/addYears` |

---

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| NextAuth + Drizzle adapter | Using database session strategy with Credentials provider | Use JWT strategy for Credentials; database strategy is for OAuth providers |
| NextAuth + App Router | Forgetting `AUTH_TRUST_HOST=true` in self-hosted Docker | Set `AUTH_TRUST_HOST=true` or `trustHost: true` in config when not on Vercel |
| Drizzle + PostgreSQL | Running `drizzle-kit push` in production Docker Compose | Run `drizzle-kit migrate` as part of container startup command |
| Docker Compose + Next.js | Using `NEXT_PUBLIC_` vars in runtime `environment:` block | Set `NEXT_PUBLIC_` vars at image build time; use server-only vars for runtime config |
| PostgreSQL + Docker | Not setting `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` in env | Always set all three; `pg_isready` health check needs the correct user/db |
| Next.js + Docker | Missing `COPY .next/static` and `COPY public` in standalone mode | Standalone output requires manual copy of static assets into the output directory |

---

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| No index on `home_id` foreign key in tasks/contractors/service_records | Slow dashboard loads; queries scan full table | Add `index()` on every foreign key column in Drizzle schema | Noticeable at ~1,000 rows per table |
| `setInterval` in dashboard polling without `useEffect` cleanup | Memory grows on tab keep-open; stale intervals stack on hot reload | Always `return () => clearInterval(id)` from `useEffect` | Immediately noticeable in development HMR |
| Fetching all tasks then filtering in JavaScript | Fast at 10 tasks, slow at 500 | Filter at the query level with `where` clauses; use Drizzle's `eq()`, `lte()` | ~500 rows on a slow connection |
| N+1 query in service records list (fetch record, then fetch contractor per record) | Noticeable latency on contractor detail pages | Use Drizzle relational queries (`with: { contractor: true }`) to eager-load | ~20+ records |

---

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Exposing PostgreSQL port 5432 in Docker Compose `ports:` | Database accessible from host network or external traffic | Remove `ports` from postgres service; let services communicate via internal Docker network only |
| No `AUTH_SECRET` (or short/weak secret) in production | JWT tokens forgeable; session hijack possible | Generate a 32-byte random secret: `openssl rand -base64 32`; set as `AUTH_SECRET` env var |
| Storing contractor national ID / passport in plaintext without access control | Sensitive PII exposed if DB is compromised | Ensure DB is not publicly accessible; consider field-level encryption for PII fields (v2 concern, but plan for it) |
| Missing CSRF protection on Server Actions | CSRF attacks on state-mutating actions | Next.js Server Actions have built-in CSRF protection via Same-Origin checks — do not disable it |
| Running Next.js or Postgres containers as root | Container escape gives root access to host | Add `user: node` to Next.js service; Postgres official image runs as `postgres` user by default |

---

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Dashboard polling shows stale data for 30 seconds after marking task done | User marks task complete but it still shows as overdue | Optimistically update local state immediately; polling reconciles in background |
| Task marked "done" with no confirmation that next occurrence was scheduled | User thinks task is gone, misses next due date | Show next due date in the completion confirmation ("Done. Next due: March 15") |
| Cascading home delete with only one confirmation click | Accidental delete of all tasks/contractors/records with no recovery | Two-step confirmation: type home name to confirm; make irreversibility explicit |
| Overdue task count in browser tab title goes stale | User's OS-level notification (tab badge) lags by up to 30s | Update document title as part of the polling refresh cycle, not just on page load |
| Contractor fields (national ID, vehicle number) visible without context | Feels intrusive to users unfamiliar with managed property contexts | Group sensitive contractor fields in a collapsible "Visitor Record" section |

---

## "Looks Done But Isn't" Checklist

- [ ] **Auth protection:** Middleware redirects browsers — verify Route Handlers and Server Actions also call `auth()` and return 401 if no session
- [ ] **Task recurrence:** "Mark done" shows correct next due date for month-end dates (Jan 31 → Feb 28, not Mar 3) and leap year boundaries
- [ ] **Cascading delete:** Deleting a home removes all tasks, service records, and contractors — verify with a DB query after delete, not just UI state
- [ ] **Docker startup:** App container waits for Postgres to be ready (health check), not just started — verify by `docker compose up` on a fresh volume
- [ ] **Migration on deploy:** `drizzle-kit migrate` runs on app startup — verify by checking `__drizzle_migrations` table after first boot
- [ ] **Static assets:** `.next/static` and `public/` are present in the Docker image — verify by loading the app without a CDN
- [ ] **Polling cleanup:** Dashboard `setInterval` is cleared on component unmount — verify in React DevTools by navigating away and back
- [ ] **Timezone display:** Task due dates display in local time, not UTC — verify by checking a task created at 11 PM local time shows correct date next day

---

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Wrong session strategy (database instead of JWT) | LOW | Change `session.strategy` to `"jwt"` in auth config; clear existing sessions from DB; re-login |
| Recurrence stored as interval days, needs semantic format | HIGH | Schema migration to add recurrence rule columns; backfill existing tasks; rewrite calculation logic |
| Migration history manually modified | HIGH | Restore from last known-good migration snapshot; replay migrations on a test DB; compare schemas |
| Cascading delete accidentally wiped data | HIGH | Restore from Docker volume backup; no in-app recovery path — prevention is the only mitigation |
| `drizzle-kit push` ran on production DB | MEDIUM–HIGH | Compare schema against last migration; write a corrective migration to restore any dropped columns |
| Static assets missing in Docker image | LOW | Rebuild image with corrected Dockerfile `COPY` steps |

---

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| NextAuth null session with database strategy | Foundation (auth setup) | Login, navigate to a Server Component route, confirm `auth()` returns user |
| Middleware not a security boundary | Foundation (auth setup) | Direct `curl` POST to a Route Handler without a session cookie returns 401 |
| Task recurrence month-end/DST bugs | Task recurrence feature phase | Unit test: addMonths(Jan 31) = Feb 28, addYears(Feb 29 leap) = Feb 28 non-leap |
| Drizzle push in production | Foundation (Docker/migrations setup) | `package.json` scripts reviewed; production Compose uses `migrate` not `push` |
| Cascading delete missing indexes | Foundation (schema design) | `\d tasks` in psql shows index on `home_id` column |
| Docker build freezes env vars | Foundation (Docker Compose setup) | Build image, change `NEXT_PUBLIC_` in compose, restart — value should NOT change |
| `depends_on` race condition | Foundation (Docker Compose setup) | `docker compose up` on fresh volume succeeds without retry on first boot |
| SessionProvider in Server Component | Foundation (auth setup) | No `useSession must be wrapped` errors in browser console |
| Cascade delete wipes too much | Foundation (schema design) | Document cascade graph before writing schema; integration test confirms correct tables cleared |
| Polling memory leak | Dashboard feature phase | Navigate away from dashboard; Chrome DevTools heap snapshot shows no growing interval count |

---

## Sources

- [NextAuth v5 auth() returns null — GitHub Issue #12894](https://github.com/nextauthjs/next-auth/issues/12894)
- [Database session + Credentials login — GitHub Discussion #4394](https://github.com/nextauthjs/next-auth/discussions/4394)
- [Auth.js Protecting Routes — Official Docs](https://authjs.dev/getting-started/session-management/protecting)
- [Auth.js Deployment — Official Docs](https://authjs.dev/getting-started/deployment)
- [3 Biggest Mistakes with Drizzle ORM — Medium](https://medium.com/@lior_amsalem/3-biggest-mistakes-with-drizzle-orm-1327e2531aff)
- [Drizzle ORM Migrations — Official Docs](https://orm.drizzle.team/docs/migrations)
- [Drizzle Kit Migrate — Official Docs](https://orm.drizzle.team/docs/drizzle-kit-migrate)
- [Docker Compose Health Checks — Last9](https://last9.io/blog/docker-compose-health-checks/)
- [A gotcha with Next.js production builds in Docker Compose — DEV Community](https://dev.to/mattishida/a-gotcha-with-nextjs-production-builds-in-docker-compose-2232)
- [Task Recurrence Edge Cases — Apriorit](https://www.apriorit.com/dev-blog/web-recurring-events-feature-calendar-app-development)
- [Date Math Edge Cases — Scott Hanselman](https://www.hanselman.com/blog/back-to-basics-explore-the-edge-cases-or-date-math-will-get-you)
- [Foreign Key Design Mistakes — DevX](https://www.devx.com/web-development-zone/foreign-key-design-mistakes-teams-make/)
- [Next.js Session Management: Solving NextAuth Persistence Issues — Clerk](https://clerk.com/articles/nextjs-session-management-solving-nextauth-persistence-issues)
- [NextAuth Credentials Login Not Updating Session Fix (Next.JS 15) — Medium](https://medium.com/@ibrahimmuhammad271/nextauth-credentials-login-not-updating-session-heres-the-fix-nextjs-15-2b88269c4982)

---
*Pitfalls research for: Home management app (Homey) — Next.js + Drizzle + NextAuth + Docker Compose*
*Researched: 2026-04-03*
