# Architecture Patterns

**Domain:** Home management web app (Next.js App Router)
**Researched:** 2026-04-03
**Confidence:** HIGH — all patterns verified against official Next.js docs and current community practice

---

## Recommended Architecture

```
Browser
  └── Next.js App (Docker container)
        ├── Middleware (auth guard — Edge runtime)
        ├── App Router (file-system routing)
        │     ├── Server Components (default — data fetching, layout, static UI)
        │     │     └── passes props down to ↓
        │     └── Client Components ("use client" — interactivity, polling, forms)
        │           └── calls ↓
        ├── Server Actions (mutations — mark done, create task, add contractor)
        ├── Route Handlers (API routes — /api/auth/* for NextAuth)
        └── Data Access Layer (DAL — Drizzle queries, always checks session)
              └── PostgreSQL (Docker container, same Compose network)
```

All components in `app/` are Server Components by default. Client Components are leaves — small interactive islands pushed to the edges of the component tree. Data flows server → client (props), and mutations flow client → server (Server Actions).

---

## Component Boundaries

| Component | Responsibility | Communicates With |
|-----------|---------------|-------------------|
| `middleware.ts` | Intercepts all requests, checks session, redirects unauthenticated users to `/login` | NextAuth session, Next.js router |
| `app/layout.tsx` | Root shell: fonts, grain overlay, global CSS | All pages via slot |
| `app/(auth)/` route group | Login and signup pages — no sidebar | NextAuth `signIn()` / `signOut()` |
| `app/(app)/` route group | Authenticated shell: sidebar nav, home context | Session provider, active home state |
| `app/(app)/homes/` | Home selector page, home creation | DAL: homes queries |
| `app/(app)/dashboard/` | Cockpit view, polling wrapper | DAL: tasks queries (overdue / due today / upcoming) |
| `app/(app)/tasks/` | Task list, task detail, task form | DAL: tasks + contractors queries |
| `app/(app)/contractors/` | Contractor list, contractor detail, contractor form | DAL: contractors + service records |
| `app/(app)/service-records/` | Service record list, service record form | DAL: service records + tasks + contractors |
| `app/(app)/settings/` | Profile settings, home settings | DAL: users + homes |
| `app/api/auth/[...nextauth]/` | NextAuth catch-all handler | PostgreSQL (session persistence) |
| `lib/db/` | Drizzle client singleton, schema definitions | PostgreSQL |
| `lib/dal/` | Data Access Layer: all query functions, each function calls `auth()` internally | `lib/db/`, NextAuth |
| `lib/actions/` | Server Actions: all mutation functions | `lib/dal/`, `revalidatePath()` |
| `lib/recurrence/` | Pure utility: calculates next due date from frequency + last completion | None (pure functions) |
| `lib/notifications/` | In-app notification state: reads reminders table, surfaces due alerts | `lib/dal/` |
| `components/ui/` | Shared design-system primitives (Button, Card, Badge, etc.) | Used by all page components |
| `components/layout/` | Sidebar, TopBar, HomeSelector dropdown | Session, active home context |
| `components/features/` | Feature-specific components (TaskCard, ContractorCard, ServiceRecordRow) | Receive props from server parents |

---

## Data Flow

### Read path (Server Component rendering)

```
Request arrives
  → middleware.ts checks session → redirect to /login if unauthenticated
  → App Router renders matching Server Component
  → Server Component calls DAL function (e.g., getTasks(homeId))
  → DAL verifies session internally, queries PostgreSQL via Drizzle
  → Data returned as props to Server Component
  → Server Component renders HTML, optionally passes data to Client Component children
  → HTML streamed to browser
```

### Write path (Server Actions)

```
User interaction in Client Component (form submit, button click)
  → Client Component calls Server Action (e.g., markTaskDone(taskId))
  → Server Action validates input, calls DAL mutation
  → DAL checks session, executes Drizzle mutation against PostgreSQL
  → Server Action calls revalidatePath('/dashboard') to bust cache
  → Next.js re-renders affected Server Components
  → Updated UI streamed back to client
```

### Dashboard polling (30-second refresh)

```
DashboardPoller (Client Component, "use client")
  → useEffect with setInterval(30_000)
  → calls router.refresh() each tick
  → Next.js re-fetches all Server Component data for the dashboard route
  → No dedicated WebSocket or SSE needed
```

The `router.refresh()` approach is the canonical App Router method for 30-second polling — it re-runs Server Component data fetching without a full page reload or client-side fetch layer.

### Notification flow (in-app only)

```
Recurrence engine writes next_due_at to tasks table on task completion
  → reminder rows store (task_id, offset_days, notified_at)
  → NotificationBanner (Client Component, polls or reads on page load)
  → calls Server Action/Route Handler: getActiveReminders(userId)
  → DAL queries: tasks where due_date <= now + offset AND notified_at IS NULL
  → returns list of pending notifications
  → Client marks as seen via Server Action
```

No background process required for MVP — notifications surface on next page load/render. This avoids the complexity of a cron daemon while still delivering reminder value.

---

## Patterns to Follow

### Pattern 1: Data Access Layer with built-in auth check

Every DAL function calls `auth()` internally and throws if no session exists. Never trust that middleware alone guards data — the DAL is the last line of defense.

```typescript
// lib/dal/tasks.ts
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { tasks } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'

export async function getTasksByHome(homeId: string) {
  const session = await auth()
  if (!session?.user?.id) throw new Error('Unauthorized')

  return db
    .select()
    .from(tasks)
    .where(and(eq(tasks.homeId, homeId), eq(tasks.userId, session.user.id)))
}
```

The `userId` filter on every query is the multi-home scoping strategy. No RLS needed — application-level scoping is sufficient for a single-user self-hosted app.

### Pattern 2: Server Action for mutations + cache invalidation

```typescript
// lib/actions/tasks.ts
'use server'

import { revalidatePath } from 'next/cache'
import { markTaskDoneInDB, createNextOccurrence } from '@/lib/dal/tasks'
import { createServiceRecord } from '@/lib/dal/service-records'
import { calculateNextDue } from '@/lib/recurrence'

export async function markTaskDone(taskId: string, createRecord: boolean) {
  const task = await markTaskDoneInDB(taskId)
  if (createRecord) {
    await createServiceRecord({ taskId, date: new Date() })
  }
  const nextDue = calculateNextDue(task.frequency, task.lastCompletedAt)
  await updateTaskDueDate(taskId, nextDue)
  revalidatePath('/dashboard')
  revalidatePath('/tasks')
}
```

### Pattern 3: Recurrence as pure functions

The recurrence engine has no side effects and no DB dependency. It takes a frequency spec and a reference date, returns the next due date. This makes it testable in isolation and callable from anywhere (actions, migration scripts, tests).

```typescript
// lib/recurrence/index.ts
type Frequency = 'daily' | 'weekly' | 'monthly' | 'yearly' | { days: number }

export function calculateNextDue(frequency: Frequency, fromDate: Date): Date {
  // pure calculation — no async, no DB
}
```

### Pattern 4: Client Component island for dashboard polling

```typescript
// components/features/DashboardPoller.tsx
'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export function DashboardPoller({ intervalMs = 30_000 }: { intervalMs?: number }) {
  const router = useRouter()
  useEffect(() => {
    const id = setInterval(() => router.refresh(), intervalMs)
    return () => clearInterval(id)
  }, [router, intervalMs])
  return null  // renders nothing — pure behavior
}
```

Place `<DashboardPoller />` inside the dashboard Server Component. The Server Component renders it as a client island. Data fetching stays server-side.

### Pattern 5: Route groups for layout isolation

```
app/
  (auth)/          ← no sidebar, full-bleed layout
    login/
    signup/
  (app)/           ← authenticated layout with sidebar
    layout.tsx     ← sidebar + session provider
    homes/
    dashboard/
    tasks/
    contractors/
    service-records/
    settings/
```

Route groups (parentheses folders) share layouts without affecting URLs. The `(app)` layout wraps all authenticated routes with the sidebar and active-home context.

---

## Anti-Patterns to Avoid

### Anti-Pattern 1: Fetching data in Client Components with useEffect

**What:** `useEffect(() => fetch('/api/tasks'), [])` in a Client Component
**Why bad:** Ships JavaScript to browser for work that could stay on server. Adds loading states, error handling, race conditions. Slower perceived performance.
**Instead:** Fetch in a Server Component parent, pass data as props to Client Component children.

### Anti-Pattern 2: Single `userId` scoping without `homeId` on every query

**What:** Query tasks by `userId` only, no `homeId` filter
**Why bad:** All homes return all tasks. Switching homes shows wrong data. Bug is invisible until the user has two homes.
**Instead:** Always scope queries with BOTH `userId` AND `homeId`. Never query tasks, contractors, or service records without both.

### Anti-Pattern 3: Skipping DAL auth checks because middleware "already handled it"

**What:** Removing `auth()` calls from DAL functions because middleware guards all routes
**Why bad:** Server Actions can be called directly. Any route misconfiguration exposes raw DB access. Defense-in-depth requires the DAL to be independently safe.
**Instead:** Every DAL function verifies the session. Middleware is a UX convenience, not a security boundary.

### Anti-Pattern 4: Computing task status in the UI layer

**What:** Dashboard component calculates "overdue" by comparing `task.dueDate` to `new Date()` in JavaScript
**Why bad:** Inconsistent with DB-based queries. Can't sort/filter by status in SQL. Status drifts between renders.
**Instead:** Compute status in the DAL query or as a Drizzle computed column. Return status as a field. UI only renders what the server provides.

### Anti-Pattern 5: Embedding recurrence logic inside Server Actions

**What:** Recurrence calculation mixed into `markTaskDone` action inline
**Why bad:** Can't test in isolation. Can't reuse for bulk operations or migrations. Logic buried and hard to find.
**Instead:** `lib/recurrence/` is a pure utility module imported wherever needed.

---

## Project Folder Structure

```
homey/
  app/
    (auth)/
      login/
        page.tsx
      signup/
        page.tsx
    (app)/
      layout.tsx              ← sidebar shell, session required
      homes/
        page.tsx              ← home selector
        new/page.tsx          ← create first home
      dashboard/
        page.tsx              ← cockpit view (Server Component + DashboardPoller)
      tasks/
        page.tsx
        [id]/page.tsx
        new/page.tsx
      contractors/
        page.tsx
        [id]/page.tsx
        new/page.tsx
      service-records/
        page.tsx
        new/page.tsx
      settings/
        page.tsx
    api/
      auth/[...nextauth]/route.ts
  components/
    ui/                       ← Button, Card, Badge, Input, etc.
    layout/                   ← Sidebar, TopBar
    features/
      tasks/                  ← TaskCard, TaskForm, DashboardPoller
      contractors/            ← ContractorCard, ContractorForm
      service-records/        ← ServiceRecordRow, ServiceRecordForm
      notifications/          ← NotificationBanner
  lib/
    db/
      index.ts                ← Drizzle client singleton
      schema.ts               ← all table definitions
    dal/
      tasks.ts
      contractors.ts
      service-records.ts
      homes.ts
      users.ts
      notifications.ts
    actions/
      tasks.ts
      contractors.ts
      service-records.ts
      homes.ts
    recurrence/
      index.ts                ← pure calculateNextDue function
    auth.ts                   ← NextAuth config export
  middleware.ts               ← session check, route protection
  docker-compose.yml
  Dockerfile
  drizzle.config.ts
```

---

## Database Schema Boundaries

| Table | Key Fields | Scoping |
|-------|-----------|---------|
| `users` | id, email, password_hash | Root entity |
| `homes` | id, user_id, name, address, type | Scoped to user |
| `trade_types` | id, name | Global seed data (no user scope) |
| `contractors` | id, home_id, user_id, name, trade_type_id, phone, email, vehicle_number, national_id, notes | Scoped to home + user |
| `tasks` | id, home_id, user_id, name, description, frequency, frequency_interval, due_date, last_completed_at, linked_contractor_id | Scoped to home + user |
| `task_reminders` | id, task_id, offset_days, notified_at | Child of task |
| `service_records` | id, home_id, user_id, task_id (nullable), contractor_id (nullable), cost, date, notes | Scoped to home + user |

Foreign key cascade: deleting a home cascades to all contractors, tasks, reminders, and service records for that home.

---

## Docker Compose Architecture

```
docker-compose.yml
  services:
    app:                          ← Next.js (output: standalone)
      build: .
      ports: 3000:3000
      environment:
        DATABASE_URL: postgres://homey:secret@db:5432/homey
        NEXTAUTH_SECRET: ...
      depends_on: db
    db:                           ← PostgreSQL 16
      image: postgres:16-alpine
      volumes:
        - postgres_data:/var/lib/postgresql/data
      environment:
        POSTGRES_DB: homey
        POSTGRES_USER: homey
        POSTGRES_PASSWORD: secret
  volumes:
    postgres_data:
```

Services communicate over the internal Docker Compose network using service names as hostnames (`db` resolves to the PostgreSQL container). The `output: standalone` in `next.config.ts` is required — it bundles all dependencies into `.next/standalone/` so the production image only needs Node, not `node_modules`.

---

## Scalability Considerations

This is a single-user self-hosted MVP. Scalability beyond one user is explicitly out of scope. However, the architecture supports future expansion without rewrites:

| Concern | MVP approach | Future-ready because |
|---------|-------------|----------------------|
| Multi-user | userId scoping on all tables | Adding tenants = adding users, schema already correct |
| Notifications | On-request polling only | Reminder table exists; adding pg_cron or a worker is additive |
| Task history | Reset on completion, no history table | Audit log table can be added without changing existing schema |
| Home sharing | Owners only | `homes.user_id` can become a `home_members` join table |

---

## Suggested Build Order

Build order follows hard dependencies: you cannot build a feature before the layer it depends on exists.

```
Layer 1: Infrastructure (no dependencies)
  ├── Docker Compose (app + db services)
  ├── PostgreSQL schema + Drizzle config
  └── Database migrations setup (drizzle-kit)

Layer 2: Auth foundation (depends on Layer 1)
  ├── NextAuth configuration (email + password, credentials provider)
  ├── Session handling + middleware route protection
  └── Login / signup pages

Layer 3: Home scoping (depends on Layer 2)
  ├── Homes table + DAL queries
  ├── Home selector page (post-signup redirect)
  └── Sidebar with active home context

Layer 4: Core domain — Tasks (depends on Layers 2 + 3)
  ├── Tasks schema + DAL
  ├── Recurrence utility (pure functions, testable standalone)
  ├── Task CRUD pages + Server Actions
  └── Task reminder schema

Layer 5: Core domain — Contractors (depends on Layers 2 + 3)
  ├── Trade types seed data
  ├── Contractors schema + DAL
  └── Contractor CRUD pages + Server Actions

Layer 6: Service Records (depends on Layers 4 + 5)
  ├── Service records schema + DAL (nullable task_id + contractor_id)
  ├── Service record creation (from task completion + standalone)
  └── Service record list views

Layer 7: Dashboard (depends on Layers 4 + 6)
  ├── Dashboard query (overdue / due today / upcoming grouping)
  ├── DashboardPoller client component (30s refresh)
  └── Cockpit layout

Layer 8: Notifications (depends on Layer 4)
  ├── Task reminders schema (already exists from Layer 4)
  ├── Notification surface logic (query reminders due now)
  └── NotificationBanner client component

Layer 9: Settings + polish (depends on all prior layers)
  ├── Profile settings
  ├── Home settings + delete (cascade)
  └── Design system pass (grain overlay, animations, typography)
```

**Critical dependency:** Dashboard (Layer 7) requires tasks to exist in a queryable form, which requires both the recurrence engine (for correct due dates) and the full task lifecycle. Build tasks completely before touching the dashboard.

**Parallelizable:** Layers 4 and 5 (Tasks and Contractors) have no dependency on each other. They can be built in any order or simultaneously.

---

## Sources

- [Next.js App Router: Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components) — HIGH confidence
- [Next.js App Router Patterns 2026](https://dev.to/teguh_coding/nextjs-app-router-the-patterns-that-actually-matter-in-2026-146) — MEDIUM confidence
- [Auth.js Protecting Routes](https://authjs.dev/getting-started/session-management/protecting) — HIGH confidence
- [Next.js Middleware Auth 2025](https://www.hashbuilds.com/articles/next-js-middleware-authentication-protecting-routes-in-2025) — MEDIUM confidence
- [Drizzle ORM with Next.js App Router](https://strapi.io/blog/how-to-use-drizzle-orm-with-postgresql-in-a-nextjs-15-project) — MEDIUM confidence
- [Next.js + Docker Compose Production](https://serversinc.io/blog/how-to-deploy-next-js-to-a-docker-container-complete-2025-production-guide/) — MEDIUM confidence
- [Dockerize Next.js + Drizzle + PostgreSQL](https://dev.to/nsrez/dockerize-nextjs-and-setup-drizzle-orm-with-postgresql-locally-with-docker-in-nextjs-4oli) — MEDIUM confidence
- [Next.js Project Structure 2025](https://nextjs.org/docs/app/getting-started/project-structure) — HIGH confidence (official docs)
- [Polling in Next.js App Router discussion](https://github.com/vercel/next.js/discussions/72012) — MEDIUM confidence
