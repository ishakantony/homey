---
phase: 01-foundation
plan: 01
subsystem: infra
tags: [next.js, postgresql, drizzle, docker, tailwind, typescript]

# Dependency graph
requires: []
provides:
  - Next.js 16.2.2 project with TypeScript, App Router, Turbopack
  - Docker Compose with PostgreSQL 17 and pg_isready health check
  - Multi-stage Dockerfile with standalone output
  - Drizzle ORM schema (tradeCategories table) and programmatic migration runner
  - Trade category seed (16 categories, idempotent with onConflictDoNothing)
  - Tailwind v4 design system: 11 Homey color tokens as @theme utilities
  - DM Serif Display + Plus Jakarta Sans via next/font/google as CSS variables
  - fadeSlideUp + float keyframe animations
  - Grain overlay via body::before SVG feTurbulence
affects: [01-02, 01-03, all subsequent phases]

# Tech tracking
tech-stack:
  added:
    - next@16.2.2
    - react@19.2.4
    - drizzle-orm@0.45.2
    - drizzle-kit@0.31.10
    - pg@8.20.0
    - better-auth@1.5.6
    - bcryptjs@3.0.3
    - zod@4.3.6
    - date-fns@4.1.0
    - rrule@2.8.1
    - tailwindcss@4 (@tailwindcss/postcss)
    - tsx
  patterns:
    - Tailwind v4 CSS-first config via @theme block in globals.css (no tailwind.config.js)
    - Drizzle migrations run programmatically at startup via scripts/migrate.ts (never drizzle-kit push)
    - Fonts loaded via next/font/google and injected as CSS variables into html element
    - Docker Compose depends_on with condition: service_healthy for Postgres readiness

key-files:
  created:
    - package.json
    - tsconfig.json
    - next.config.ts
    - postcss.config.mjs
    - docker-compose.yml
    - Dockerfile
    - .env.example
    - .gitignore
    - drizzle.config.ts
    - lib/db/index.ts
    - lib/db/schema.ts
    - lib/db/seed.ts
    - scripts/migrate.ts
    - app/globals.css
    - app/layout.tsx
    - app/page.tsx
  modified: []

key-decisions:
  - "Tailwind v4 @theme block for design tokens — generates bg-cream, text-sage-deep etc. utilities without tailwind.config.js"
  - "programmatic migrate() at startup (not drizzle-kit push) — supports Docker container lifecycle"
  - "onConflictDoNothing for seed — idempotent, safe to run on every startup"
  - "tsconfig paths set to @/* -> ./* (not ./src/*) since app router is at root, not in src/"

patterns-established:
  - "Pattern 1: All Tailwind design tokens go in @theme block in app/globals.css — generates utility classes"
  - "Pattern 2: Raw CSS vars in :root for rgba() usage in shadows/overlays"
  - "Pattern 3: Fonts as CSS variables via next/font/google, applied to html element className"
  - "Pattern 4: Programmatic DB migrations + seed in scripts/migrate.ts, run before app server"

requirements-completed: [INFR-01, INFR-02, INFR-04, UI-02, UI-03]

# Metrics
duration: 6min
completed: 2026-04-03
---

# Phase 01 Plan 01: Bootstrap — Next.js 16 + Docker Compose + Drizzle + Tailwind v4 Design System

**Next.js 16.2.2 project bootstrapped with Docker Compose + PostgreSQL 17, Drizzle ORM with programmatic migrations, 16-category trade seed, and Tailwind v4 design system with 11 Homey color tokens and DM Serif Display / Plus Jakarta Sans fonts.**

## Performance

- **Duration:** 6 min
- **Started:** 2026-04-03T14:50:23Z
- **Completed:** 2026-04-03T14:56:35Z
- **Tasks:** 2
- **Files modified:** 16

## Accomplishments

- Next.js 16.2.2 with standalone output, all Phase 1 dependencies installed and building cleanly
- Docker Compose: PostgreSQL 17-alpine with pg_isready health check, app service with service_healthy dependency
- Drizzle ORM: tradeCategories schema, programmatic migration runner, 16-category seed with idempotent upsert
- Tailwind v4 CSS-first design system: 11 Homey color tokens as @theme utilities, both Google Fonts as CSS variables, fadeSlideUp/float animations, grain overlay

## Task Commits

1. **Task 1: Initialize Next.js project, Docker Compose, and Drizzle infrastructure** - `1415e76` (feat)
2. **Task 2: Configure design system — Tailwind v4 tokens, fonts, and globals.css** - `58f88e2` (feat)

## Files Created/Modified

- `package.json` — Next.js 16.2.2 + all Phase 1 deps (better-auth, drizzle-orm, pg, bcryptjs, zod, date-fns, rrule)
- `next.config.ts` — output: standalone added for Docker builds
- `postcss.config.mjs` — @tailwindcss/postcss plugin for Tailwind v4
- `tsconfig.json` — paths alias fixed to @/* -> ./* (app at root, not src/)
- `docker-compose.yml` — PostgreSQL 17 with pg_isready health check + app service with service_healthy
- `Dockerfile` — multi-stage build (deps/builder/runner) copying migration files into runner
- `.env.example` — DATABASE_URL, BETTER_AUTH_SECRET, BETTER_AUTH_URL, NEXT_PUBLIC_BETTER_AUTH_URL
- `.gitignore` — .env excluded, drizzle/meta/ excluded, .next/ excluded
- `drizzle.config.ts` — dialect postgresql, schema ./lib/db/schema.ts
- `lib/db/index.ts` — drizzle(pool, { schema }) with pg Pool
- `lib/db/schema.ts` — tradeCategories table with uuid pk, varchar name (unique), timestamp createdAt
- `lib/db/seed.ts` — 16 trade categories with onConflictDoNothing idempotency
- `scripts/migrate.ts` — programmatic migrate() + seed() runner
- `app/globals.css` — Tailwind v4 @theme tokens, :root CSS vars, fadeSlideUp/float keyframes, grain overlay
- `app/layout.tsx` — DM Serif Display + Plus Jakarta Sans fonts, base body classes
- `app/page.tsx` — redirects to /login

## Decisions Made

- `tsconfig.json` paths alias was generated as `@/* -> ./src/*` by create-next-app even with `--src-dir=false`. Fixed to `@/* -> ./*` since app/ is at root.
- Initialized Next.js in a temp dir and moved files (create-next-app blocks init when existing files are present — CLAUDE.md, .planning/ etc.)
- Used clean `npm install` after moving files (copying node_modules directory corrupted binary executables)

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed tsconfig path alias from ./src/* to ./**

- **Found during:** Task 1 (project initialization)
- **Issue:** create-next-app generated `"@/*": ["./src/*"]` even though `--src-dir=false` was passed. App Router is at `app/` at root, so imports using `@/` would fail.
- **Fix:** Changed tsconfig.json paths to `"@/*": ["./*"]`
- **Files modified:** `tsconfig.json`
- **Verification:** Build passes cleanly
- **Committed in:** `1415e76` (Task 1 commit)

**2. [Rule 3 - Blocking] Initialized in temp dir to avoid existing file conflicts**

- **Found during:** Task 1 (create-next-app)
- **Issue:** create-next-app refused to init in a directory with existing files (.planning/, CLAUDE.md, .references/)
- **Fix:** Ran create-next-app in /tmp/homey-init, then copied project files to /Users/ishak/Codebase/homey
- **Files modified:** All new project files
- **Verification:** Build passes cleanly
- **Committed in:** `1415e76` (Task 1 commit)

---

**Total deviations:** 2 auto-fixed (1 bug fix, 1 blocking issue)
**Impact on plan:** Both fixes required for correctness. No scope creep.

## Issues Encountered

- Copying `node_modules/` directory between locations corrupted binary executables — resolved by running `npm install` fresh in the project directory.

## User Setup Required

None - no external service configuration required. `.env` is generated with a secure `BETTER_AUTH_SECRET`. Run `docker compose up` to start.

## Next Phase Readiness

- Foundation complete: Next.js + Docker Compose + Drizzle + design system ready
- Plan 02 (Auth) can now add Better Auth schema tables alongside tradeCategories and run `drizzle-kit generate`
- Plan 03 (UI pages) can import color tokens and fonts from globals.css/layout.tsx
- No blockers

---
*Phase: 01-foundation*
*Completed: 2026-04-03*

## Self-Check: PASSED

All created files confirmed present. Both task commits (1415e76, 58f88e2) verified in git history.
