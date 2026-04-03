<!-- GSD:project-start source:PROJECT.md -->
## Project

**Homey**

Homey is a home management web app that helps homeowners track maintenance tasks, manage contractor contacts, and log service history — all scoped per home. It replaces scattered sticky notes, spreadsheets, and mental checklists with one calm, organized tool. The MVP ships two core features (maintenance tracking + contractor/service history) wrapped in a cockpit-style dashboard, self-hosted via Docker Compose.

**Core Value:** Overdue and upcoming maintenance tasks are always visible at a glance, so nothing about your home falls through the cracks.

### Constraints

- **Tech stack**: Next.js App Router + PostgreSQL + Drizzle + NextAuth + Tailwind — already decided, non-negotiable
- **Deployment**: Docker Compose self-hosted — no Vercel, no cloud services
- **Auth**: Email + password only, no email verification, no OAuth
- **Design**: Must match the visual language from HTML reference mockups in `.references/`
- **Notifications**: In-app only — no email infrastructure, no push notification services
- **Scope**: Two features only (maintenance + contractors/service records) — resist feature creep
<!-- GSD:project-end -->

<!-- GSD:stack-start source:research/STACK.md -->
## Technology Stack

## Recommended Stack
### Core Technologies
| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Next.js | 16.2.2 | Full-stack React framework, App Router | Current stable. React Compiler stable in v16, Turbopack stable by default, ~400% faster dev startup. Server Components + Server Actions eliminate the need for a separate API layer. |
| PostgreSQL | 17.x (Docker image) | Relational database | Mature, battle-tested, excellent JSON support. Runs perfectly in Docker Compose. Drizzle's best-supported target. |
| Drizzle ORM | 0.45.2 | Type-safe SQL ORM | Lightweight (~7.4kb), zero dependencies, schema-as-code, TypeScript-first. `drizzle-kit` handles migrations. No magic — generates readable SQL. Better suited than Prisma for self-hosted Docker setups where there is no edge runtime. |
| Better Auth | 1.5.6 | Authentication (email + password) | As of September 2025, the Auth.js team joined Better Auth; new projects are explicitly recommended to use Better Auth. Has a first-class Drizzle adapter, built-in session table management, rate limiting, and type-safe API. Replaces NextAuth for new projects. |
| Tailwind CSS | 4.2.2 | Utility-first CSS | v4 stable since January 2025. CSS-file-based config (no tailwind.config.js needed), up to 5x faster full builds, 100x faster incremental builds. Integrates directly into Next.js 16 via `@import "tailwindcss"` in global.css. |
### Supporting Libraries
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| drizzle-kit | 0.31.10 | Schema migrations and introspection CLI | Every time schema changes; `drizzle-kit generate` + `drizzle-kit migrate` |
| pg (node-postgres) | 8.20.0 | PostgreSQL driver for Node.js | The standard driver; use `drizzle-orm/node-postgres` adapter with a `Pool` instance |
| @types/pg | 8.20.0 | TypeScript types for pg | Dev dependency alongside pg |
| bcryptjs | 3.0.3 | Password hashing (pure JS, no native bindings) | Use over `bcrypt` because no native C++ addon — no compilation issues in Docker. 10 salt rounds for production. |
| @types/bcryptjs | 3.0.0 | TypeScript types for bcryptjs | Dev dependency |
| date-fns | 4.1.0 | Date arithmetic and formatting | Calculate task status (overdue / due today / upcoming), format display dates, add intervals for next-due computation |
| rrule | 2.8.1 | Recurrence rule parsing and date generation | Compute next occurrence dates from recurrence rules (daily/weekly/monthly/yearly/custom). Implements iCalendar RFC 5545 — same standard as Google Calendar. Store rule as a string in the DB, compute next dates at runtime. |
| zod | 4.3.6 | Schema validation | Validate Server Action inputs and form data before DB writes |
### Development Tools
| Tool | Purpose | Notes |
|------|---------|-------|
| TypeScript | Type safety across the full stack | Next.js 16 ships with stable typed routes; enable `strictNullChecks: true` |
| drizzle-kit studio | Visual DB browser | `npx drizzle-kit studio` — useful during local dev to inspect DB state |
| Docker Compose | Local dev + production deployment | Run Postgres as a service alongside the Next.js app; use a health-check on the db service before starting the app |
## Installation
# Core app
# Database
# Auth
# Password hashing
# Date / recurrence
# Validation
# Styling (Tailwind v4 — no postcss plugin needed)
## Alternatives Considered
| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Better Auth | NextAuth v5 (Auth.js) | If migrating an existing NextAuth project; it still receives security patches. For greenfield: Better Auth. |
| drizzle-orm/node-postgres + pg | drizzle-orm/postgres-js + postgres | postgres.js is slightly faster for serverless/edge; use it when deploying to Vercel/Cloudflare. For Docker-hosted Node.js, node-postgres (pg) is the conventional choice with better connection pooling via `Pool`. |
| bcryptjs | bcrypt (native) | Use native bcrypt if hashing speed matters at high scale. For a single-user app in Docker, bcryptjs is preferable — no native bindings means simpler, more reliable builds. |
| rrule | Custom interval logic | Use rrule even for simple cases — it handles edge cases (month-end dates, leap years) that custom logic will get wrong. |
| date-fns | dayjs, Luxon | date-fns v4 is ESM-native, tree-shakeable, immutable, and TypeScript-first. dayjs is smaller but less complete. Luxon handles timezones better but adds complexity not needed here. |
| Tailwind CSS (plain) | shadcn/ui component library | shadcn/ui is excellent but this project has custom HTML mockups that define the exact visual language. Building against those mockups is cleaner with plain Tailwind. Add shadcn components only if the mockup references them explicitly. |
## What NOT to Use
| Avoid | Why | Use Instead |
|-------|-----|-------------|
| NextAuth v4 | Major API change from v4 to v5; v4 is unmaintained; new projects should not start here | Better Auth |
| Prisma | Requires `prisma generate` at build time; relies on a query engine binary that complicates Docker multi-stage builds; heavier runtime | Drizzle ORM |
| bcrypt (native) | Requires native C++ binding compilation; breaks in Alpine-based Docker images without build toolchain | bcryptjs |
| moment.js | Unmaintained, mutable API, 232kb bundle weight | date-fns |
| node-cron / node-schedule (server-side) | Next.js is a request-driven server — there is no persistent process to host a cron scheduler. Server Actions and Route Handlers only run on demand. | For MVP: a Postgres-persisted `nextDue` field recalculated on task completion. For future background jobs: a separate worker process or pg_cron extension. |
| WebSockets for notifications | Massively oversized for polling-based in-app notifications on a single-user app | Simple polling: fetch `/api/notifications` every 30 seconds (already required for dashboard auto-refresh) |
| shadcn/ui | Not wrong, but this project has pixel-defined mockups. Adding an opinionated component system on top creates friction when matching the custom visual language. | Plain Tailwind CSS with hand-built components from the mockup |
| `next-auth` package (v5 beta) | Auth.js v5 remained in beta indefinitely; Better Auth now absorbs the team's effort; new projects should not invest in the beta path | `better-auth` |
## Stack Patterns for This Project
- Store `recurrenceRule` as an rrule string (e.g., `FREQ=MONTHLY;INTERVAL=3`) in the `tasks` table.
- Store `nextDue` as a computed `date` column.
- On task completion: parse the rrule, call `rrule.after(new Date())` to get the next occurrence, write it back to `nextDue`.
- On read: compare `nextDue` to today using `date-fns` `isToday`, `isPast`, `isFuture` to derive status (pending / due / overdue).
- No background scheduler needed for MVP.
- `notifications` table: `id`, `userId`, `taskId`, `message`, `readAt`, `scheduledFor`, `createdAt`.
- A Server Action or Route Handler generates notifications when a task's `nextDue` falls within a reminder window.
- The dashboard polls `/api/notifications/unread` every 30 seconds (same polling interval as dashboard refresh).
- Mark-as-read via a Server Action.
- `auth.ts` — configure `betterAuth` with `drizzleAdapter(db, { provider: "pg" })` and `emailAndPassword: { enabled: true }`.
- `app/api/auth/[...all]/route.ts` — mount the Better Auth handler.
- Use `auth()` server-side (Server Components, Server Actions, middleware) to get the session.
- Use `createAuthClient()` client-side for `signIn.email`, `signUp.email`, `signOut`.
## Version Compatibility
| Package | Compatible With | Notes |
|---------|-----------------|-------|
| next@16.2.2 | react@19.2.4, react-dom@19.2.4 | React 19 is the required peer for Next.js 16 |
| drizzle-orm@0.45.2 | drizzle-kit@0.31.10 | Always keep these in sync; mismatched versions cause migration errors |
| better-auth@1.5.6 | drizzle-orm@0.45.2 | Uses `better-auth/adapters/drizzle`; the adapter generates auth schema tables alongside app tables |
| tailwindcss@4.2.2 | next@16 | v4 uses `@tailwindcss/postcss` plugin (not the old `tailwind-plugin`); no `tailwind.config.js` required |
| rrule@2.8.1 | date-fns@4.1.0 | Independently used; rrule generates `Date` objects, date-fns processes them |
| bcryptjs@3.0.3 | better-auth@1.5.6 | Better Auth has its own password hashing but `saltAndHashPassword` utility is often implemented with bcryptjs for custom validation layers |
## Sources
- Context7 `/vercel/next.js` — App Router, Server Actions, stable feature flags
- Context7 `/drizzle-team/drizzle-orm-docs` — node-postgres driver setup, schema definition, migrations
- Context7 `/better-auth/better-auth` — email/password setup, Drizzle adapter configuration
- Context7 `/websites/authjs_dev` — Credentials provider pattern (for reference only; Better Auth preferred)
- npm registry (verified live): next@16.2.2, drizzle-orm@0.45.2, better-auth@1.5.6, tailwindcss@4.2.2, date-fns@4.1.0, rrule@2.8.1, drizzle-kit@0.31.10, pg@8.20.0, bcryptjs@3.0.3
- [Auth.js is now part of Better Auth](https://better-auth.com/blog/authjs-joins-better-auth) — September 2025 announcement, HIGH confidence
- [Next.js 16.2 release blog](https://nextjs.org/blog/next-16-2) — March 2026, confirms current stable version
- [Tailwind CSS v4.0 release](https://tailwindcss.com/blog/tailwindcss-v4) — January 2025 stable release
- [drizzle-orm npm](https://www.npmjs.com/package/drizzle-orm) — 0.45.2 confirmed current stable (v1.0 still in beta)
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd:quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd:debug` for investigation and bug fixing
- `/gsd:execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->



<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd:profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
