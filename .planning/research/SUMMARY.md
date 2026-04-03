# Project Research Summary

**Project:** Homey — Home Management Web App
**Domain:** Residential/managed-property maintenance tracking + contractor/service history
**Researched:** 2026-04-03
**Confidence:** HIGH (stack verified against live npm registry and official docs; architecture verified against Next.js official documentation; pitfalls sourced from GitHub issues and official deployment guides)

## Executive Summary

Homey is a self-hosted, single-user home management app focused on two features: maintenance task tracking with recurrence and a contractor/service history log. Research across stack, features, architecture, and pitfalls consistently points to the same build approach: Next.js 16 App Router with Server Components for data fetching, Server Actions for mutations, Drizzle ORM for PostgreSQL, Better Auth for email/password authentication, and Docker Compose for deployment. This is a well-understood full-stack pattern with stable tooling as of early 2026 — no experimental choices are required.

The primary competitive positioning is not feature breadth but focus. Every major competitor (HomeZada, Homer, HomeLedger) targets suburban homeowners with cluttered multi-feature platforms. Homey occupies a gap none of them address: managed-property environments where contractor identity verification (vehicle number, national ID/passport) is a workflow requirement, paired with an always-on cockpit display mode. These two differentiators are low implementation cost but high contextual value — they should ship in the initial version, not be deferred.

The principal risk is foundation quality. Eight of the identified pitfalls must be addressed before any feature work begins: Better Auth with JWT strategy (not database sessions with Credentials), DAL-level auth checks on every mutation, `drizzle-kit migrate` (never `push`) in production Docker, health-checked `depends_on` in Docker Compose, foreign key indexes in schema, cascade graph documented before schema is written, environment variable strategy for Docker builds, and `SessionProvider` wrapped in a dedicated client component. Getting these right in the foundation phase eliminates the highest-recovery-cost failures later.

---

## Key Findings

### Recommended Stack

The recommended stack avoids any experimental or beta dependencies. Next.js 16 with the App Router provides Server Components and Server Actions that eliminate the need for a separate API layer — data fetching happens in server-rendered components and mutations flow through typed server functions. PostgreSQL 17 running in Docker with Drizzle ORM provides type-safe schema-as-code with readable generated SQL. Better Auth 1.5.6 replaces NextAuth for new projects following the Auth.js team merger in September 2025.

Two library choices deserve emphasis: `rrule` (not custom interval arithmetic) for recurrence computation, and `date-fns` (not manual date math) for due date calculations. These are not style preferences — custom interval-day storage is a documented failure mode that breaks on month-end dates and requires a costly schema migration to fix. The recurrence engine must use calendar-aware arithmetic from day one.

**Core technologies:**
- **Next.js 16.2.2**: Full-stack React framework (App Router) — Server Components + Server Actions eliminate separate API layer; Turbopack default; React Compiler stable
- **PostgreSQL 17 (Docker)**: Relational database — mature, battle-tested, excellent JSON support, Drizzle's best-supported target
- **Drizzle ORM 0.45.2**: Type-safe SQL ORM — lightweight, zero dependencies, schema-as-code, no binary query engine (clean Docker builds)
- **Better Auth 1.5.6**: Authentication — Auth.js team absorbed Sept 2025; first-class Drizzle adapter; type-safe API; replaces NextAuth for all new projects
- **Tailwind CSS 4.2.2**: Utility-first CSS — v4 stable Jan 2025; CSS-file-based config; up to 100x faster incremental builds
- **rrule 2.8.1**: Recurrence computation — implements RFC 5545 iCalendar; handles month-end clamping, leap years, DST correctly
- **date-fns 4.1.0**: Date arithmetic and display — ESM-native, tree-shakeable, immutable, TypeScript-first
- **Zod 4.3.6**: Input validation — validate Server Action inputs and form data before DB writes

### Expected Features

Research against HomeZada, Homer, HomeLedger, and Centriq (shut down Jan 2025) identifies a clear feature boundary. The platform has a defined floor (table stakes) and a small set of genuine differentiators. Everything else — AI suggestions, appliance inventory, financial tracking, document storage, email notifications, multi-user — is anti-feature territory for this scope.

**Must have (table stakes):**
- Task CRUD with due date and auto-calculated status (overdue/due/upcoming) — users expect status to be computed, not manually set
- Recurring task schedules (daily/weekly/monthly/yearly) — most maintenance is periodic; static tasks are just a list app
- Multiple reminders per task with in-app notification delivery — tasks without reminders are spreadsheets
- Mark task done, optionally creates service record, resets recurrence — closes the task-to-history loop
- Service record CRUD (date, contractor, cost, notes) — "who fixed it and what did it cost?" is asked constantly
- Contractor CRUD (name, trade, phone, email) — most-reached-for data during contractor visits
- Multi-home support with home selector — vacation homes, rental properties are common
- Dashboard/cockpit with overdue-first layout — glanceable status is why users open the app
- Responsive web UI — used on the go during contractor visits; no native app needed

**Should have (competitive differentiators):**
- Always-on cockpit display mode with 30-second auto-refresh — iPad-mounted wall display; no competitor targets this use case
- Contractor identity fields (vehicle number, national ID/passport) — managed-property visitor log requirement; unique to Homey
- Task completion flow → service record creation — pre-filled, one-click from the mark-done dialog
- Per-home contractor scoping — same trade, different contractor per property; global contacts cause confusion
- Self-hosted via Docker Compose — privacy-conscious and IT-adjacent users seek this; all major competitors are cloud-only

**Defer (v2+):**
- Task completion history log — add when users ask "what did I do last year?"
- Filtering and sorting on list pages — add when any user has enough tasks that a plain ordered list is insufficient
- Data export (CSV) — add when users request backup/portability
- Task templates/seasonal checklists — useful after users confirm they want faster task creation
- Shared households/multi-user — add when single-user is a stated blocker
- Email notifications — add if users report missing reminders due to not having the app open

### Architecture Approach

The recommended architecture uses Next.js App Router conventions throughout: Server Components as the default (data fetching, layout, static UI), Client Components as interactive leaves (forms, polling, client-side state), Server Actions for all mutations, and a Data Access Layer that enforces session checks independently of middleware. All routes fall into two layout groups — `(auth)/` for unauthenticated pages and `(app)/` for the authenticated shell with sidebar — ensuring clean layout isolation without URL pollution.

**Major components:**
1. **Middleware (`middleware.ts`)** — Edge runtime; intercepts requests; redirects unauthenticated browsers to `/login`; not a security boundary for data
2. **Data Access Layer (`lib/dal/`)** — Every function calls `auth()` internally and throws on no session; scopes all queries with both `userId` AND `homeId`; the actual security boundary
3. **Server Actions (`lib/actions/`)** — All mutations; validates input with Zod; calls DAL; calls `revalidatePath()` to invalidate server cache
4. **Recurrence engine (`lib/recurrence/`)** — Pure functions; no DB dependency; takes frequency spec + reference date; returns next due date; independently testable
5. **DashboardPoller (Client Component)** — `useEffect` with `setInterval(30_000)` calling `router.refresh()`; renders nothing; placed inside dashboard Server Component as a behavior island
6. **PostgreSQL schema (`lib/db/schema.ts`)** — Seven tables: `users`, `homes`, `trade_types`, `contractors`, `tasks`, `task_reminders`, `service_records`; home-cascading deletes; explicit indexes on all foreign key columns

### Critical Pitfalls

1. **Better Auth JWT strategy required for Credentials provider** — Using database session strategy with the Credentials (email/password) provider causes `auth()` to return `null` in Server Components despite a valid session cookie. This is a documented bug. Set `session: { strategy: "jwt" }` in auth config from day one. JWT strategy is correct for self-hosted single-user deployments.

2. **Middleware is not a security boundary** — `middleware.ts` redirects browsers; it does not protect Server Actions or Route Handlers. Direct POST requests bypass middleware entirely. Every DAL function must call `auth()` and return/throw on no session. Never rely on middleware alone for authorization.

3. **Recurrence must use calendar-aware arithmetic** — Storing recurrence as `interval_days` and computing `current_due + N * 86400` breaks on February (no Feb 31), month-end dates, and DST transitions. Use `date-fns addMonths()` / `addYears()` which handle end-of-month clamping correctly. This is a schema-level decision — changing it later requires a migration and logic rewrite.

4. **`drizzle-kit push` destroys production data** — `push` is for local development only. In Docker Compose, the app startup command must run `drizzle-kit migrate` (not push). Never call push from a production deploy script. Add a `migrations/` folder to version control.

5. **Docker Compose startup race condition** — `depends_on: db` only waits for the container to start, not for PostgreSQL to accept connections. The app container will fail on first boot attempting migrations against an unready database. Use `condition: service_healthy` with a `pg_isready` health check on the db service.

6. **`NEXT_PUBLIC_` variables are frozen at build time** — Environment variables prefixed `NEXT_PUBLIC_` are inlined into the JavaScript bundle at image build time. Docker Compose `environment:` overrides are ignored at runtime for these variables. Keep configuration server-side (no prefix) for runtime-injectable values.

---

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Foundation
**Rationale:** Eight critical pitfalls all point to the same place — foundational infrastructure must be correct before any feature work. Auth strategy, DAL auth checks, migration workflow, Docker Compose health checks, foreign key indexes, and environment variable strategy are all schema- or config-level decisions with HIGH recovery cost if deferred. Building any feature on a broken foundation multiplies the correction cost.
**Delivers:** Runnable Docker Compose environment; PostgreSQL schema with all tables, foreign keys, and indexes; working Better Auth with JWT strategy; login/signup/logout pages; middleware + DAL auth pattern established; `drizzle-kit migrate` wired into container startup
**Addresses:** Auth, multi-home data model, session management
**Avoids:** Pitfalls 1 (null session), 2 (middleware trust), 4 (push vs migrate), 5 (startup race), 6 (env var freeze), 7 (cascade index missing)

### Phase 2: Home Management
**Rationale:** Home scoping is the prerequisite for every domain feature. Tasks, contractors, and service records are all scoped to a home. The DAL's `homeId + userId` double-filter pattern must exist before any of those entities can be queried. This phase also establishes the authenticated app shell (sidebar, home selector, active home context) that all subsequent pages live inside.
**Delivers:** Home creation and listing; home selector page; authenticated app shell layout with sidebar; active home context passed to child layouts
**Addresses:** Multi-home support, home selector (table stakes)
**Avoids:** Anti-pattern of querying tasks without homeId scope

### Phase 3: Tasks and Recurrence
**Rationale:** Tasks are the primary value proposition. The recurrence engine is a pure utility that must be correct before task CRUD ships — marking a task done without correct next-due calculation is a broken product. Both the schema (semantic recurrence rule, not interval days) and the utility (`lib/recurrence/` with `date-fns`) must be built and tested before the UI.
**Delivers:** Task CRUD (create, view, edit, delete); recurrence rule storage and computation; task status auto-calculation (overdue/due/upcoming); mark task done with recurrence reset; task reminder schema
**Addresses:** Maintenance task list, recurring task schedules, mark done, task due date + status (all table stakes)
**Avoids:** Pitfall 3 (recurrence month-end/DST bugs); Anti-pattern 4 (status computed in UI layer); Anti-pattern 5 (recurrence logic in Server Actions)

### Phase 4: Contractors
**Rationale:** Contractors are architecturally independent of tasks — they can be built in any order relative to Phase 3. Placing contractors here (after tasks) allows the service record phase to immediately follow with both foreign keys available. Contractor identity fields (vehicle number, national ID/passport) are a first-class differentiator and must be in this phase, not deferred.
**Delivers:** Contractor CRUD (name, trade type, phone, email, vehicle number, national ID/passport); trade type seed data; per-home contractor scoping; contractor detail page
**Addresses:** Contractor contact storage, contractor identity fields (differentiator)
**Avoids:** Anti-pattern 2 (querying without homeId scope)

### Phase 5: Service Records
**Rationale:** Service records require both tasks (nullable foreign key) and contractors (nullable foreign key) to exist first. The key UX flow — "mark task done" optionally pre-filling a service record — can only be wired once both entities exist. This phase completes the core value proposition loop: task created → task done → service record created → history logged.
**Delivers:** Service record CRUD (standalone and linked); mark-task-done dialog that optionally creates pre-filled service record; service record list view (per home)
**Addresses:** Service/repair history log, task completion creates service record (both table stakes/differentiators)

### Phase 6: Dashboard and Notifications
**Rationale:** The dashboard is explicitly dependent on tasks existing in a queryable form (per ARCHITECTURE.md). The cockpit view — overdue-first, auto-refresh, always-on display mode — is the primary UX differentiator and requires the full task lifecycle (including recurrence and status calculation) to be stable. Notifications build on the reminder schema that was created in Phase 3.
**Delivers:** Cockpit dashboard with overdue/due/upcoming grouping; DashboardPoller (30-second auto-refresh via `router.refresh()`); in-app notification banner surfacing due reminders; notification mark-as-read
**Addresses:** Dashboard/overview (table stakes), always-on cockpit display mode, multiple reminders per task (all P1)
**Avoids:** Polling memory leak (setInterval cleanup); stale dashboard state after task completion (optimistic update pattern)

### Phase 7: Settings and Polish
**Rationale:** Profile and home settings have no feature dependencies and are safely deferred until the domain features are stable. This phase also includes design system pass (grain overlay, typography, animations from mockups) and the two-step home delete confirmation (required UX safety for cascading delete).
**Delivers:** Profile settings; home settings + two-step destructive delete confirmation; design system refinement pass; responsive layout verification
**Addresses:** Persistent login, responsive UI (table stakes); cascading delete UX safety

### Phase Ordering Rationale

- Foundation first because eight pitfalls are foundation-phase concerns with HIGH or MEDIUM-HIGH recovery cost if deferred
- Home scoping second because it is a hard prerequisite for all domain entities — you cannot scope tasks, contractors, or service records to a home that doesn't exist in the session context
- Tasks before service records because service records have a nullable foreign key to tasks; you need the task lifecycle working to implement the mark-done → service-record flow
- Contractors before service records for the same reason — service records need both foreign keys available
- Dashboard last among domain features because it explicitly requires the task lifecycle to be stable and correct before its queries are meaningful
- Notifications in the same phase as dashboard because they share the same polling infrastructure and the reminder schema already exists from Phase 3

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 1 (Foundation):** Better Auth configuration with Drizzle adapter has several documented gotchas. Recommend `/gsd:research-phase` to pull current Better Auth setup docs before implementation — the auth.ts config, session strategy, and `AUTH_TRUST_HOST` requirement for self-hosted Docker are all configuration-sensitive.
- **Phase 3 (Tasks and Recurrence):** The rrule library API and its interaction with date-fns for next-occurrence computation is non-trivial. Recommend pulling rrule documentation before writing the recurrence engine to ensure correct RFC 5545 rule string format.
- **Phase 6 (Dashboard and Notifications):** Dashboard polling pattern (`router.refresh()` from `useEffect`) is the canonical App Router approach but has nuance around cache invalidation scope. Recommend verifying current Next.js 16 behavior before implementation.

Phases with standard patterns (skip research-phase):
- **Phase 2 (Home Management):** Standard CRUD with Drizzle. Well-documented patterns in ARCHITECTURE.md.
- **Phase 4 (Contractors):** Standard CRUD. No integration complexity.
- **Phase 5 (Service Records):** Standard CRUD with nullable foreign keys. Pattern is straightforward given Drizzle schema examples in ARCHITECTURE.md.
- **Phase 7 (Settings and Polish):** Standard settings pages. No novel patterns.

---

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | All package versions verified against live npm registry; library choices confirmed via official documentation (Context7, official blogs); Better Auth merger announcement from official Better Auth blog |
| Features | MEDIUM | Based on competitor website analysis and app store listings; no direct user interviews; competitive gap analysis is inference from observed feature sets |
| Architecture | HIGH | All patterns verified against official Next.js App Router documentation; DAL pattern and Server Action patterns from official Next.js docs; Docker Compose patterns from multiple production guides |
| Pitfalls | HIGH | Most critical pitfalls sourced from GitHub issues with reproduction steps and from official deployment documentation; recovery cost estimates based on scope of change required |

**Overall confidence:** HIGH

### Gaps to Address

- **User timezone handling:** The architecture specifies "store UTC, display in local timezone" but the implementation approach for timezone capture (from browser vs. user settings vs. homes table) is not specified. The `homes` table should include a timezone column. Resolve during Phase 3 (task schema design) before writing the recurrence engine.
- **Reminder offset UX:** Multiple reminders per task is in scope but the UI for configuring reminder offsets (e.g., "3 days before AND on the day") is not covered in architecture research. This needs a form design decision during Phase 3 planning.
- **Contractor identity field sensitivity:** PITFALLS.md flags that national ID / passport fields are sensitive PII and notes field-level encryption as a v2 concern. For MVP, ensure the DB container does not expose port 5432 externally. Add a planning note for v2 to evaluate encryption options.
- **Cockpit display mode specifics:** "Always-on display mode" is identified as a differentiator but the implementation details (kiosk mode, URL parameter, separate layout) are not defined in research. Needs UX decision during Phase 6 planning.

---

## Sources

### Primary (HIGH confidence)
- Context7 `/vercel/next.js` — App Router, Server Components, Server Actions, middleware, project structure
- Context7 `/drizzle-team/drizzle-orm-docs` — node-postgres driver, schema definition, migrations, push vs migrate
- Context7 `/better-auth/better-auth` — email/password setup, Drizzle adapter configuration, session strategy
- npm registry (live, verified) — next@16.2.2, drizzle-orm@0.45.2, better-auth@1.5.6, tailwindcss@4.2.2, date-fns@4.1.0, rrule@2.8.1, drizzle-kit@0.31.10, pg@8.20.0, bcryptjs@3.0.3
- [Auth.js joins Better Auth announcement](https://better-auth.com/blog/authjs-joins-better-auth) — September 2025; HIGH confidence
- [Next.js 16.2 release blog](https://nextjs.org/blog/next-16-2) — current stable version confirmation
- [Tailwind CSS v4.0 release](https://tailwindcss.com/blog/tailwindcss-v4) — v4 stable, CSS-file config
- [Auth.js Protecting Routes](https://authjs.dev/getting-started/session-management/protecting) — middleware vs DAL security boundary
- [Auth.js Deployment docs](https://authjs.dev/getting-started/deployment) — `AUTH_TRUST_HOST` requirement
- [Drizzle Kit Migrate docs](https://orm.drizzle.team/docs/drizzle-kit-migrate) — push vs migrate clarification
- [NextAuth null session GitHub Issue #12894](https://github.com/nextauthjs/next-auth/issues/12894) — documented bug, Credentials + database strategy

### Secondary (MEDIUM confidence)
- [HomeZada features](https://www.homezada.com/homeowners) — competitor feature set
- [Homer app store listing](https://apps.apple.com/us/app/homer-the-home-management-app/id1250049341) — competitor feature set
- [Buildium property maintenance software 2026](https://www.buildium.com/blog/best-property-maintenance-software/) — managed-property feature landscape
- [Next.js App Router Patterns 2026](https://dev.to/teguh_coding/nextjs-app-router-the-patterns-that-actually-matter-in-2026-146) — community patterns
- [Docker Compose Health Checks](https://last9.io/blog/docker-compose-health-checks/) — startup race condition prevention
- [Task Recurrence Edge Cases](https://www.apriorit.com/dev-blog/web-recurring-events-feature-calendar-app-development) — month-end/DST failure modes
- [Next.js + Docker Compose Production](https://serversinc.io/blog/how-to-deploy-next-js-to-a-docker-container-complete-2025-production-guide/) — standalone output, static asset COPY

### Tertiary (LOW confidence)
- [HomeLedger best apps 2025](https://www.homeledger.app/resources/best-home-maintenance-tracking-apps-for-2025-and-what-makes-ours-different) — competitor self-reported; needs independent verification
- [NewHomeSource 10 best apps](https://www.newhomesource.com/learn/10-best-apps-managing-new-home/) — multi-app survey; MEDIUM at best; used only to confirm feature landscape shape

---
*Research completed: 2026-04-03*
*Ready for roadmap: yes*
