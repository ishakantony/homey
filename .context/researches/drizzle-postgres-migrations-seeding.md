# Drizzle ORM + PostgreSQL: Migrations, Seeding & Reset

> Researched: 2026-04-04
> Stack: Next.js 16 + Drizzle ORM 0.45.2 + drizzle-kit 0.31.10 + pg 8.20.0 + PostgreSQL 17

---

## 1. Migration Workflow

### How `drizzle-kit generate` Works

1. **Schema Analysis** -- Reads TypeScript schema files (e.g. `lib/db/schema.ts`) and creates a JSON snapshot
2. **Comparison** -- Diffs the current snapshot against the most recent one in `drizzle/meta/`
3. **SQL Generation** -- Produces migration SQL based on the diff
4. **File Output** -- Creates files in `drizzle/`:
   - `XXXX_<name>.sql` -- the generated SQL statements
   - `meta/XXXX_snapshot.json` -- schema state at that point
   - `meta/_journal.json` -- migration index/journal

**Output structure:**

```
drizzle/
├── meta/
│   ├── 0000_snapshot.json
│   ├── 0001_snapshot.json
│   └── _journal.json
├── 0000_bored_firedrake.sql
├── 0001_fancy_the_anarchist.sql
└── 0002_magical_mauler.sql
```

### How `drizzle-kit migrate` Works

1. **Reads** all `.sql` files from `drizzle/`
2. **Fetches** migration history from the `__drizzle_migrations` table in Postgres
3. **Identifies** which migrations haven't been applied yet
4. **Applies** new migrations and records them with a hash + timestamp

**Key point:** Running `migrate` multiple times is safe -- already-applied migrations are skipped.

### The `__drizzle_migrations` Table

- Created automatically by Drizzle on first migration run
- Tracks: `id`, `hash` (file integrity), `created_at`
- Lives in the `drizzle` schema by default
- **Never drop this table in production** -- Drizzle loses track of what's been applied

**Custom table name (optional):**

```typescript
// drizzle.config.ts
export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL! },
  migrations: {
    table: "custom_migrations",
    schema: "public",
  },
});
```

### `push` vs `migrate`

| Aspect | `drizzle-kit push` | `drizzle-kit migrate` |
|--------|-------------------|----------------------|
| SQL files generated | No | Yes |
| Team collaboration | Not recommended | Recommended |
| Version control | No history | Full Git history |
| Rapid prototyping | Best for local dev | Slower (2 commands) |
| Production | Blue/green deploys only | Standard approach |
| Rollback | Difficult | Possible |

**Recommendation:** Use `migrate` for this project (already in use with 3 existing migrations).

---

## 2. Data Seeding Best Practices

### System Data vs Environment Data

| Type | Examples | Where to Seed | Tool |
|------|----------|--------------|------|
| **System/reference data** | Trade categories, roles, status codes | All environments | Migrations or idempotent seed script |
| **Environment-specific** | Demo users, sample homes, test data | Dev/staging only | Seed scripts |

### Idempotent Seeding Patterns

#### Pattern 1: `ON CONFLICT DO NOTHING` (Recommended)

Already used in this project's `lib/db/seed.ts`:

```typescript
await db
  .insert(tradeCategories)
  .values(rows)
  .onConflictDoNothing();

// With explicit conflict target (more precise):
await db
  .insert(tradeCategories)
  .values({ name: "Electrician" })
  .onConflictDoNothing({ target: tradeCategories.name });
```

**Generates:**

```sql
INSERT INTO trade_categories (name) VALUES ('Electrician')
ON CONFLICT DO NOTHING;
```

Best for: bulk inserts of reference data where duplicates should be silently skipped.

#### Pattern 2: Explicit Existence Check

```typescript
const existing = await db
  .select()
  .from(user)
  .where(eq(user.email, "dev@example.com"))
  .limit(1);

if (existing.length === 0) {
  await db.insert(user).values({ /* ... */ });
}
```

Best for: complex conditional logic, or when you need to perform side effects based on existence.

#### Pattern 3: `ON CONFLICT DO UPDATE` (Upsert)

```typescript
await db
  .insert(tradeCategories)
  .values({ id: "electrician-1", name: "Electrician" })
  .onConflictDoUpdate({
    target: tradeCategories.id,
    set: { name: "Licensed Electrician" },
  });
```

Best for: keeping seed data up-to-date across runs (e.g. updating a default category name).

### Seed Script Structure

```
lib/db/
├── index.ts          # DB connection (singleton)
├── schema.ts         # Table definitions
├── auth-schema.ts    # Auth tables
├── seed.ts           # Main seed orchestrator
└── seeds/            # Optional: split by domain
    ├── trade-categories.ts
    └── demo-data.ts
```

### Complete Seed Example

```typescript
// lib/db/seed.ts
import { db } from "./index";
import { tradeCategories } from "./schema";

const TRADE_CATEGORIES = [
  "Electrician", "Plumber", "HVAC Technician",
  "Carpenter", "Painter", "Roofer", "Landscaper",
];

async function seedTradeCategories() {
  const rows = TRADE_CATEGORIES.map((name) => ({ name }));
  await db.insert(tradeCategories).values(rows).onConflictDoNothing();
}

export async function seed() {
  console.log("Starting database seed...");
  await seedTradeCategories();
  console.log("Database seeded successfully");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seeding failed:", err);
    process.exit(1);
  });
```

---

## 3. Wiping Everything Clean

### Option A: Drop Schema (Full Nuclear Reset)

Drops everything including `__drizzle_migrations` -- you start completely fresh.

```typescript
// lib/db/reset.ts
import { db } from "./index";
import { sql } from "drizzle-orm";

async function resetDatabase() {
  await db.execute(sql`DROP SCHEMA IF EXISTS public CASCADE`);
  await db.execute(sql`CREATE SCHEMA public`);
  await db.execute(sql`DROP SCHEMA IF EXISTS drizzle CASCADE`);
  console.log("Database reset complete");
}

resetDatabase()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
```

After this, run `db:migrate` then `db:seed` to rebuild.

### Option B: `drizzle-seed` Reset Function

Truncates all data but **keeps migration history** intact.

```typescript
import { reset } from "drizzle-seed";
import { db } from "./lib/db";
import * as schema from "./lib/db/schema";

await reset(db, schema);
```

Uses `TRUNCATE CASCADE` under the hood.

### Option C: Selective Table Truncation

```typescript
import { sql } from "drizzle-orm";

await db.execute(sql`TRUNCATE TABLE homes, trade_categories CASCADE`);
```

### Recommended npm Scripts

```json
{
  "scripts": {
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:push": "drizzle-kit push",
    "db:seed": "tsx lib/db/seed.ts",
    "db:reset": "tsx lib/db/reset.ts",
    "db:fresh": "npm run db:reset && npm run db:migrate && npm run db:seed",
    "db:studio": "drizzle-kit studio"
  }
}
```

---

## 4. Next.js + Drizzle Integration

### Singleton DB Connection

Required to prevent connection pool exhaustion during Next.js hot reload:

```typescript
// lib/db/index.ts
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL!,
});

export const db = drizzle(pool, { schema });
```

This project already implements this pattern correctly.

### Usage in Server Components

```typescript
// app/dashboard/page.tsx
import { db } from "@/lib/db";
import { homes } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export default async function DashboardPage() {
  const userHomes = await db
    .select()
    .from(homes)
    .where(eq(homes.userId, userId));

  return <div>{/* render */}</div>;
}
```

### Usage in Server Actions

```typescript
"use server";
import { db } from "@/lib/db";
import { homes } from "@/lib/db/schema";

export async function createHome(formData: FormData) {
  const [home] = await db
    .insert(homes)
    .values({ userId: "...", name: formData.get("name") as string, type: "house" })
    .returning();

  revalidatePath("/dashboard");
  return home;
}
```

### Docker Integration

**docker-compose.yml** -- use healthcheck so the app waits for Postgres:

```yaml
services:
  db:
    image: postgres:17-alpine
    environment:
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: homey_db
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://postgres:postgres@db:5432/homey_db
    depends_on:
      db:
        condition: service_healthy
```

**Container entrypoint** -- run migrations + seed before starting the app:

```bash
#!/bin/bash
set -e
echo "Running migrations..."
npm run db:migrate
echo "Running seeds..."
npm run db:seed
echo "Starting application..."
npm run start
```

---

## 5. Current Project State

- **drizzle.config.ts** -- configured for PostgreSQL, schema at `./lib/db/schema.ts`, output to `./drizzle/`
- **lib/db/index.ts** -- singleton Pool connection (correct pattern)
- **lib/db/schema.ts** -- exports `homes`, `tradeCategories`, plus auth tables
- **lib/db/seed.ts** -- seeds trade categories with `onConflictDoNothing()` (correct pattern)
- **drizzle/** -- 3 existing migration files

---

## Sources

### Official Drizzle Documentation
- [Migrations Overview](https://orm.drizzle.team/docs/migrations)
- [`generate` Command](https://orm.drizzle.team/docs/drizzle-kit-generate)
- [`migrate` Command](https://orm.drizzle.team/docs/drizzle-kit-migrate)
- [`push` Command](https://orm.drizzle.team/docs/drizzle-kit-push)
- [Insert Operations](https://orm.drizzle.team/docs/insert)
- [Upsert Guide](https://orm.drizzle.team/docs/guides/upsert)
- [Seeding Overview](https://orm.drizzle.team/docs/seed-overview)
- [PostgreSQL Getting Started](https://orm.drizzle.team/docs/get-started/postgresql-new)
- [Todo App with Neon Postgres Tutorial](https://orm.drizzle.team/docs/tutorials/drizzle-nextjs-neon)

### Community Articles
- [How to Seed Data in Drizzle (The Right Way) -- DEV Community](https://dev.to/teaganga/how-to-seed-data-in-drizzle-the-right-way-2m6d)
- [How to Use Drizzle ORM with PostgreSQL in Next.js 15 -- Strapi](https://strapi.io/blog/how-to-use-drizzle-orm-with-postgresql-in-a-nextjs-15-project)
- [Dockerize Next.js with Drizzle ORM and PostgreSQL -- DEV Community](https://dev.to/nsrez/dockerize-nextjs-and-setup-drizzle-orm-with-postgresql-locally-with-docker-in-nextjs-4oli)
- [Create a Fullstack Next.js 15 App with Drizzle, PostgreSQL, and Docker -- DEV Community](https://dev.to/gourav221b/create-a-fullstack-nextjs-15-app-with-drizzle-orm-postgresql-docker-2a6g)
- [Next.js Drizzle Database Overview -- Makerkit](https://makerkit.dev/docs/nextjs-drizzle/database/overview)
- [Building Full-Stack Apps with Next.js, Drizzle ORM, and Better Auth -- Medium](https://medium.com/@abgkcode/building-a-full-stack-application-with-next-js-drizzle-orm-neon-postgresql-and-better-auth-6d7541fba48a)
- [Seeding Database With Drizzle ORM -- DEV Community](https://dev.to/anasrin/seeding-database-with-drizzle-orm-fga)

### GitHub Discussions
- [Reset entire db with reset command -- #3906](https://github.com/drizzle-team/drizzle-orm/discussions/3906)
- [Add drizzle singleton snippet code to docs -- #688](https://github.com/drizzle-team/drizzle-orm/discussions/688)
- [`__drizzle_migrations` table -- #1696](https://github.com/drizzle-team/drizzle-orm/discussions/1696)
