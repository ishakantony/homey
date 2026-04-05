# Phase 01 — Database Schema & Seed Data

## Goal

Create the `tasks` table and seed the database with a test user, a home, and a realistic set of tasks across all states (overdue, due today, upcoming, no-date, completed).

## Prerequisites

- PostgreSQL running via Docker Compose
- Existing tables: `user` (Better Auth), `homes`, `tradeCategories`
- Existing seed script: `lib/db/seed.ts` (currently seeds trade categories only)
- Migration runner: `scripts/migrate.ts`

## Deliverables

### 1. Add `tasks` table to `lib/db/schema.ts`

```
tasks:
  id              uuid, PK, defaultRandom
  homeId          uuid, FK → homes.id, onDelete cascade, required
  name            varchar(200), required
  notes           text, nullable
  frequency       varchar(50), nullable
                  — simple label: "Weekly", "Monthly", "Quarterly", "Every 6 months", "Yearly"
                  — NOT an enum, NOT rrule — just a display string
  nextDue         date, nullable
                  — tasks can exist without a due date
  completedAt     timestamp, nullable
                  — null = active, non-null = done
  createdAt       timestamp, defaultNow, required
  updatedAt       timestamp, defaultNow, required
```

Note: No `serviceRecordId` column — service records will reference tasks (`serviceRecords.taskId → tasks.id`), not the reverse.

Export `Task` and `NewTask` types (`$inferSelect` / `$inferInsert`).

### 2. Generate migration

Run `npx drizzle-kit generate` to create the migration SQL in `drizzle/`.

### 3. Extend seed script (`lib/db/seed.ts`)

Extend the existing `seed()` function in `lib/db/seed.ts`. Seed order: trade categories (existing) → demo user → home → tasks.

**Test user** (via Better Auth server-side API):
- Use dynamic import inside the seed function to avoid env var crash: `const { auth } = await import("../auth")`
  (Reason: `scripts/migrate.ts` calls `dotenv config()` after imports resolve. Static imports of `auth.ts` would fail because `BETTER_AUTH_SECRET` env var check runs at module load time, before `config()` executes.)
- Check if user with email "demo@homey.local" already exists: `db.select().from(user).where(eq(user.email, "demo@homey.local"))`
- If not, create via: `auth.api.signUpEmail({ body: { name: "Demo User", email: "demo@homey.local", password: "password123" } })`
- Query back the user row to get the generated ID for subsequent seeds:
  `const [demoUser] = await db.select().from(user).where(eq(user.email, "demo@homey.local"))`

**Home**:
- Use the `demoUser.id` from the query above as `userId` (this is a `text` field, not uuid — Better Auth convention)
- Use a stable hardcoded UUID for `homes.id`: `"550e8400-e29b-41d4-a716-446655440000"`
- Name: "Our Home", type: "house"
- Use `onConflictDoNothing()` on PK for idempotency

**Tasks** — create original tasks (not the ones from the HTML mockup). Mix of states:

| Task | Frequency | nextDue | completedAt | Expected group |
|------|-----------|---------|-------------|----------------|
| Replace HVAC filter | Monthly | 5 days ago | null | Overdue |
| Clean kitchen exhaust fan | Quarterly | 10 days ago | null | Overdue |
| Check smoke detector batteries | Every 6 months | today | null | Due Today |
| Test water shutoff valves | Yearly | today | null | Due Today |
| Inspect roof for damage | Yearly | 2 weeks from now | null | Upcoming |
| Flush water heater | Yearly | 1 month from now | null | Upcoming |
| Reseal deck wood | null | null | null | Upcoming (no date) |
| Service garage door opener | Yearly | 3 days ago | (set to yesterday) | Done |
| Deep clean carpets | Every 6 months | 1 week ago | (set to 2 days ago) | Done |

Hardcode UUID string literals in the seed source code for all 9 tasks (do NOT generate at runtime with `crypto.randomUUID()`). This ensures the same UUIDs on every run, enabling `onConflictDoNothing()` idempotency on PK.

Dates should be computed relative to "today" at seed time using `date-fns` (`subDays`, `addDays`, `addWeeks`, `addMonths`).

### 4. Run migration

```bash
npx drizzle-kit generate
npx tsx scripts/migrate.ts
```

## Files to modify

- `lib/db/schema.ts` — add `tasks` table definition and types
- `lib/db/seed.ts` — add user, home, and tasks seeding functions
- `drizzle/` — new migration file (auto-generated)

## Verification

All verification queries run via `docker compose exec` against the `db` service (Postgres 17-Alpine). The `db` service connects as user `homey` to database `homey`.

### 1. Migration runs without errors

```bash
npx tsx scripts/migrate.ts
```

Must exit 0 with no errors.

### 2. Table shape matches schema

```bash
docker compose exec db psql -U homey -d homey -c "
  SELECT column_name, data_type, is_nullable
  FROM information_schema.columns
  WHERE table_name = 'tasks'
  ORDER BY ordinal_position;
"
```

Expected columns:
| column_name  | data_type                   | is_nullable |
|--------------|-----------------------------|-------------|
| id           | uuid                        | NO          |
| home_id      | uuid                        | NO          |
| name         | character varying           | NO          |
| notes        | text                        | YES         |
| frequency    | character varying           | YES         |
| next_due     | date                        | YES         |
| completed_at | timestamp without time zone | YES         |
| created_at   | timestamp without time zone | NO          |
| updated_at   | timestamp without time zone | NO          |

### 3. Seed data is correct

```bash
docker compose exec db psql -U homey -d homey -c "
  SELECT 'users' AS entity, COUNT(*) FROM \"user\" WHERE email = 'demo@homey.local'
  UNION ALL
  SELECT 'homes', COUNT(*) FROM homes WHERE name = 'Our Home'
  UNION ALL
  SELECT 'tasks', COUNT(*) FROM tasks;
"
```

Expected: 1 user, 1 home, 9 tasks.

```bash
docker compose exec db psql -U homey -d homey -c "
  SELECT
    COUNT(*) FILTER (WHERE next_due < CURRENT_DATE AND completed_at IS NULL) AS overdue,
    COUNT(*) FILTER (WHERE next_due = CURRENT_DATE AND completed_at IS NULL) AS due_today,
    COUNT(*) FILTER (WHERE (next_due > CURRENT_DATE OR next_due IS NULL) AND completed_at IS NULL) AS upcoming,
    COUNT(*) FILTER (WHERE completed_at IS NOT NULL) AS done
  FROM tasks;
"
```

Expected: 2 overdue, 2 due_today, 3 upcoming, 2 done.

### 4. Idempotency — run again, verify no duplicates

```bash
npx tsx scripts/migrate.ts
```

Then re-run the count queries from step 3. Numbers must be identical (not doubled).

## References

- [DISCUSSION.md](./DISCUSSION.md) — schema spec, seed requirements, decisions
- [Drizzle + PostgreSQL research](../../researches/drizzle-postgres-migrations-seeding.md) — migration workflow, idempotent seeding patterns
- Existing schema: `lib/db/schema.ts`, `lib/db/auth-schema.ts`
- Existing seed: `lib/db/seed.ts`
- Migration runner: `scripts/migrate.ts`
