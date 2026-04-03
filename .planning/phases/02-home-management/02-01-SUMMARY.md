---
phase: 02-home-management
plan: "01"
subsystem: data-layer
tags: [schema, server-actions, routing, ui-component]
dependency_graph:
  requires: [phase-01-foundation]
  provides: [homes-schema, homes-server-actions, proxy-routing, background-orbs-component]
  affects: [02-02, 02-03, 02-04, 02-05]
tech_stack:
  added: []
  patterns:
    - "Drizzle pgEnum for home_type domain constraint"
    - "Server Actions with Zod validation and auth guards via auth.api.getSession"
    - "httpOnly cookie (homey_active_home) as active home source of truth"
    - "revalidatePath before redirect pattern (redirect throws NEXT_REDIRECT)"
    - "BackgroundOrbs extracted as reusable component"
key_files:
  created:
    - lib/actions/homes.ts
    - components/ui/BackgroundOrbs.tsx
    - drizzle/0000_fancy_the_anarchist.sql
  modified:
    - lib/db/schema.ts
    - proxy.ts
    - app/(auth)/layout.tsx
decisions:
  - "userId in homes table is text() not uuid() to match Better Auth user.id type"
  - "Active home tracked via httpOnly cookie homey_active_home (source of truth) + DB lastUsedAt column (secondary signal)"
  - "Authenticated users redirected to /select-home (not /dashboard) on auth page access (per D-05)"
  - "Migration applied directly to DB after drizzle-kit replaced 0000 with new full schema migration"
metrics:
  duration: "~15 minutes"
  completed: "2026-04-03"
  tasks_completed: 2
  files_changed: 6
---

# Phase 2 Plan 1: Homes Schema, Server Actions, Proxy, BackgroundOrbs Summary

homes table, 4 CRUD Server Actions with Zod + auth guards, expanded proxy routing for all Phase 2 routes, and BackgroundOrbs component extracted from auth layout.

## What Was Built

### Task 1: Homes Schema and Server Actions

Added `homeTypeEnum` and `homes` table to `lib/db/schema.ts`. The `userId` FK is `text()` to match Better Auth's user.id type (critical — using `uuid()` would cause a type mismatch). `Home` and `NewHome` TypeScript types exported via `$inferSelect` / `$inferInsert`.

Created `lib/actions/homes.ts` with 4 Server Actions:

- **createHome**: validates input, inserts home, sets `homey_active_home` cookie, redirects to `/dashboard`
- **updateHome**: validates, updates with ownership check, redirects to `/settings`  
- **deleteHome**: deletes with ownership check, clears cookie if active home deleted, redirects to `/create-home` if last home or `/select-home` otherwise
- **selectHome**: verifies ownership, updates `lastUsedAt`, sets cookie, redirects to `/dashboard`

All actions: Zod validation via `homeSchema`, `auth.api.getSession` auth guard, `revalidatePath` before `redirect` (required — redirect throws).

Generated and applied migration `0000_fancy_the_anarchist.sql` creating the `home_type` enum and `homes` table with FK cascade delete.

### Task 2: Proxy Expansion and BackgroundOrbs Extraction

Replaced `proxy.ts` content to cover all Phase 2 routes. Key change: authenticated users on `/login` or `/signup` now redirect to `/select-home` (was `/dashboard`), per D-05. New protected routes: `/tasks`, `/contractors`, `/records`, `/settings`, `/create-home`, `/select-home`.

Extracted 4 background orb divs from `app/(auth)/layout.tsx` into `components/ui/BackgroundOrbs.tsx`. Auth layout now imports `<BackgroundOrbs />` with zero visual change.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Migration conflict between worktree and DB state**
- **Found during:** Task 1 migration apply
- **Issue:** drizzle-kit `generate` replaced the existing `0000_magical_mauler.sql` (already applied to DB) with a new `0000_fancy_the_anarchist.sql` containing the full updated schema. The DB migration tracker still referenced the old hash. Running `migrate()` would skip the new 0000 (same index) leaving homes table un-created.
- **Fix:** Applied homes table SQL directly to DB via `docker exec psql`, then updated the `drizzle.__drizzle_migrations` hash to match the new migration file. Drizzle state is now consistent.
- **Files modified:** drizzle/0000_fancy_the_anarchist.sql (tracked), drizzle/meta/ (gitignored by design)
- **Commit:** ffa1adc

## Known Stubs

None — this plan creates data layer only. No UI rendering components that could contain stubs.

## Self-Check: PASSED

- lib/db/schema.ts: FOUND
- lib/actions/homes.ts: FOUND
- components/ui/BackgroundOrbs.tsx: FOUND
- drizzle/0000_fancy_the_anarchist.sql: FOUND
- proxy.ts: FOUND (modified)
- app/(auth)/layout.tsx: FOUND (modified)
- Commit ffa1adc: FOUND
- Commit 4f3158b: FOUND
- homes table in DB: VERIFIED
- TypeScript: CLEAN
