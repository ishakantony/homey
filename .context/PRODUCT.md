# Homey — Product & Codebase Reference

> Last updated: 2026-04-04
> Overall completion: ~15-20% — infrastructure done, core features unbuilt

---

## What Is Homey

A self-hosted home management web app for tracking maintenance tasks, managing contractor contacts, and logging service history — all scoped per home. Replaces sticky notes and spreadsheets with one calm, organized tool. MVP ships two core features (maintenance tracking + contractor/service history) wrapped in a cockpit-style dashboard, deployed via Docker Compose.

**Core value:** Overdue and upcoming maintenance tasks are always visible at a glance.

**Constraints:** Single-user self-hosted, no email infra, no OAuth, no push notifications, no cloud deploy. In-app notifications only via polling.

---

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | Next.js (App Router) | 16.2.2 |
| UI | React | 19.2.4 |
| Database | PostgreSQL (Docker) | 17.x |
| ORM | Drizzle ORM | 0.45.2 |
| Migrations | drizzle-kit | 0.31.10 |
| DB Driver | pg (node-postgres) | 8.20.0 |
| Auth | Better Auth | 1.5.6 |
| Password Hashing | bcryptjs | 3.0.3 |
| Styling | Tailwind CSS | 4.2.2 |
| Validation | Zod | 4.3.6 |
| Dates | date-fns | 4.1.0 |
| Recurrence | rrule | 2.8.1 |
| Runtime | Node.js 22 Alpine (Docker) | — |

**Key config:** React Compiler enabled, standalone output for Docker, Tailwind v4 via `@tailwindcss/postcss` (no tailwind.config.js).

---

## Project Structure

```
homey/
├── app/
│   ├── layout.tsx                  # Root layout — fonts (DM Serif Display + Plus Jakarta Sans)
│   ├── page.tsx                    # Redirects to /login
│   ├── globals.css                 # Tailwind v4 @theme, design tokens, grain overlay
│   ├── (auth)/                     # Public routes
│   │   ├── login/page.tsx          # Email/password sign-in
│   │   └── signup/page.tsx         # Account creation
│   ├── (pre-app)/                  # Post-auth, pre-home routes
│   │   ├── create-home/page.tsx    # First home creation
│   │   └── select-home/page.tsx    # Multi-home switcher
│   ├── (app)/                      # Protected routes — sidebar layout
│   │   ├── layout.tsx              # Auth guard + home guard + sidebar
│   │   ├── dashboard/page.tsx      # PLACEHOLDER — shows home name only
│   │   ├── tasks/page.tsx          # PLACEHOLDER — empty state
│   │   ├── contractors/page.tsx    # PLACEHOLDER — empty state
│   │   ├── records/page.tsx        # PLACEHOLDER — empty state
│   │   └── settings/
│   │       ├── page.tsx            # Account settings + manage homes
│   │       └── ManageHomes.tsx     # Full home CRUD inline editing
│   └── api/
│       └── auth/[...all]/route.ts  # Better Auth handler (GET/POST)
├── components/
│   ├── sidebar/
│   │   ├── Sidebar.tsx             # Fixed 260px sidebar with nav + home name
│   │   └── SidebarNav.tsx          # Client component — active state, sign out
│   ├── homes/
│   │   ├── HomeTypeGrid.tsx        # 4-column radio grid (house/apartment/condo/other)
│   │   └── DeleteHomeModal.tsx     # Confirmation modal — type home name to delete
│   └── ui/
│       └── BackgroundOrbs.tsx      # Floating blurred gradient orbs for auth/pre-app pages
├── lib/
│   ├── db/
│   │   ├── schema.ts              # App tables: homes, trade_categories + enums
│   │   ├── auth-schema.ts         # Better Auth tables: user, session, account, verification
│   │   ├── index.ts               # Drizzle instance with pg Pool
│   │   └── seed.ts                # 16 trade categories seeded on migration
│   ├── actions/
│   │   └── homes.ts               # Server actions: createHome, updateHome, deleteHome, selectHome
│   ├── auth.ts                    # Better Auth config (email+password, 7-day sessions, Drizzle adapter)
│   └── auth-client.ts             # Client auth: signIn.email, signUp.email, signOut
├── drizzle/
│   ├── 0000_bored_firedrake.sql   # Only migration — auth tables + homes + trade_categories
│   └── meta/                      # Migration journal + snapshots
├── scripts/
│   └── migrate.ts                 # Runs drizzle migrate on startup
├── .references/                   # 13 HTML mockups defining target visual design
│   ├── IDEA.md                    # Product vision document
│   ├── landing.html               # Public landing page
│   ├── login.html, signup.html    # Auth pages
│   ├── create-home.html           # Home creation
│   ├── home-selector.html         # Home switcher
│   ├── dashboard.html             # Cockpit view with stats + task cards
│   ├── tasks.html                 # Task list page
│   ├── task-detail.html           # Task editing view
│   ├── contractors.html           # Contractor list
│   ├── records.html               # Service records
│   └── settings.html              # Settings page
├── docker-compose.yml             # PostgreSQL 17 + Next.js app, health checks
├── Dockerfile                     # Multi-stage (deps → builder → runner), auto-migrate on start
├── drizzle.config.ts              # Drizzle kit: postgresql, schema path, output dir
├── next.config.ts                 # standalone output, reactCompiler: true
├── postcss.config.mjs             # @tailwindcss/postcss plugin
├── tsconfig.json                  # Strict mode, @/* path alias
├── .env.example                   # DATABASE_URL, BETTER_AUTH_SECRET/URL
└── CLAUDE.md                      # Full project docs, stack decisions, conventions
```

---

## Database Schema

### Current Tables (1 migration)

**Auth tables** (Better Auth managed):
- `user` — id, name, email (unique), emailVerified, image, timestamps
- `session` — id, token (unique), expiresAt, userId → user, ipAddress, userAgent, timestamps
- `account` — id, userId → user, providerId, accountId, accessToken, refreshToken, password, timestamps
- `verification` — id, identifier, value, expiresAt, timestamps

**App tables:**
- `homes` — id (uuid), userId → user (cascade delete), name (varchar 100), address (varchar 300, nullable), type (enum: house/apartment/condo/other, default house), lastUsedAt (nullable), createdAt, updatedAt
- `trade_categories` — id (uuid), name (varchar 100, unique), createdAt

**Seeded trade categories (16):** Electrician, Plumber, HVAC Technician, Carpenter, Painter, Roofer, Landscaper, Pest Control, General Contractor, Locksmith, Appliance Repair, Cleaning Service, Window & Glass, Flooring, Tiler, Other

### Tables NOT yet created
- `tasks` / `maintenance_tasks` — recurring maintenance with rrule, nextDue
- `contractors` — per-home contractor records linked to trade categories
- `service_records` — maintenance history log
- `notifications` — in-app notification queue

---

## Design System

### Colors (CSS custom properties in globals.css)
```
--color-cream: #FBF8F3          --color-cream-dark: #F3EDE4
--color-sage: #7C9A82            --color-sage-light: #E8F0E9       --color-sage-deep: #5A7D62
--color-terracotta: #C67B5C     --color-terracotta-light: #F2DDD3
--color-charcoal: #2D3436       --color-warm-gray: #8B8680         --color-warm-gray-light: #B5B0A9
--color-destructive: #C0392B    --color-white: #FFFFFF
```

### Layout tokens
```
--sidebar-w: 260px              --topbar-h: 72px
```

### Typography
- **Serif:** DM Serif Display (400, italic) — headers, branding
- **Sans:** Plus Jakarta Sans (300-700) — body, UI
- Loaded via `next/font/google` with `swap` display

### Animations
- `fadeSlideUp` — opacity 0 + translateY(24px) → visible, 0.8s (staggered delays for cascading)
- `float` — scale + translate, 18-25s infinite (background orbs)
- `spin` — 360deg at 1s (loading spinner)
- Grain overlay via SVG feTurbulence at 3% opacity on body::before

---

## Auth Flow

1. `/` redirects to `/login`
2. Login/signup via Better Auth (`authClient.signIn.email` / `signUp.email`)
3. Session: 7-day expiry, daily refresh, httpOnly cookie
4. `(app)/layout.tsx` guard: no session → `/login`, no homes → `/create-home`
5. Active home tracked in `homey_active_home` httpOnly cookie (sameSite lax)
6. Home selection priority: cookie → lastUsedAt → first home

**Auth config:** Email/password only, 8-char minimum, no complexity rules, no email verification.

---

## Server Actions

All in `lib/actions/homes.ts`, all Zod-validated:

| Action | What it does |
|--------|-------------|
| `createHome(formData)` | Creates home, sets active cookie, redirects to dashboard |
| `updateHome(homeId, formData)` | Validates ownership, updates home, revalidates |
| `deleteHome(homeId)` | Validates ownership, deletes, clears cookie if active, redirects appropriately |
| `selectHome(homeId)` | Sets active cookie, updates lastUsedAt, redirects to dashboard |

Zod schema: `{ name: string(1-100), address?: string(0-300), type: house|apartment|condo|other }`

---

## Implementation Status

### Built (complete)
- [x] Better Auth setup (email/password, Drizzle adapter, session management)
- [x] Database connection, migrations, seed script
- [x] Docker Compose + multi-stage Dockerfile with auto-migration
- [x] Login and signup pages (validation, error states, animations)
- [x] Create home and select home pages (multi-home support)
- [x] Settings page with ManageHomes (inline edit, delete with confirmation modal)
- [x] Sidebar navigation with active states, home name display, sign out
- [x] Design system tokens, fonts, animations, grain overlay
- [x] Root layout, route groups, auth/home guards
- [x] BackgroundOrbs, HomeTypeGrid, DeleteHomeModal components

### Placeholder (scaffolded, empty state only)
- [ ] Dashboard — shows home name, placeholder text
- [ ] Tasks — "No tasks yet" empty state
- [ ] Contractors — "No contractors yet" empty state
- [ ] Records — "No records yet" empty state

### Unbuilt (core MVP features)
- [ ] Tasks schema + CRUD + recurrence (rrule) + nextDue computation
- [ ] Contractors schema + CRUD + trade category linking
- [ ] Service records schema + CRUD + contractor/task linking
- [ ] Dashboard cockpit: stats cards (overdue/due today/upcoming), task list
- [ ] Notifications table + polling endpoint + mark-as-read
- [ ] Task completion flow (recalculate nextDue from rrule)
- [ ] Dashboard auto-refresh (30s polling)

---

## Planned Patterns (from CLAUDE.md)

- Store `recurrenceRule` as rrule string (e.g. `FREQ=MONTHLY;INTERVAL=3`) in tasks table
- Store `nextDue` as computed date column
- On task completion: `rrule.after(new Date())` → write back to nextDue
- Derive status at read time: `isToday`/`isPast`/`isFuture` from date-fns
- Notifications: `scheduledFor` field, poll `/api/notifications/unread` every 30s
- No background scheduler — all computed on-demand

---

## Environment

```env
DATABASE_URL=postgresql://homey:homey@localhost:5432/homey
BETTER_AUTH_SECRET=<openssl rand -base64 32>
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000
```

Docker Compose: PostgreSQL on 5432, app on 3000, pgdata volume, health checks on db.

---

## Reference Mockups

13 HTML files in `.references/` define the exact target visual language. All pages should match these mockups — do not use component libraries like shadcn/ui. Build with plain Tailwind against the mockups.

Key mockups for unbuilt features:
- `dashboard.html` — Stats cards + task list cockpit
- `tasks.html` — Task list with filters
- `task-detail.html` — Task edit/create form
- `contractors.html` — Contractor cards/list
- `records.html` — Service record entries
