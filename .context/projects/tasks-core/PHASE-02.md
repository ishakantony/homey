# Phase 02 — /tasks Page & Server Actions

## Goal

Build the `/tasks` page that displays tasks grouped by urgency (Overdue, Due Today, Upcoming, Done) with stats at the top, and wire up Mark Done / Revert actions. Match the visual design from `.references/tasks.html`.

## Prerequisites

- Phase 01 complete: `tasks` table exists with seed data
- Active home resolution pattern established in `app/(app)/layout.tsx`
- Design tokens already in `globals.css` (sage, terracotta, cream, charcoal, etc.)
- Fonts loaded: DM Serif Display (headings), Plus Jakarta Sans (body)

## Deliverables

### 1. Server Actions — `lib/actions/tasks.ts`

Two actions, both requiring auth + ownership verification:

**`markTaskDone(taskId: string)`**
- Get session via `auth.api.getSession({ headers })`
- Get active home from `homey_active_home` cookie
- Verify the task belongs to the active home
- Set `completedAt = new Date()` and `updatedAt = new Date()`
- `revalidatePath("/tasks")`

**`revertTask(taskId: string)`**
- Same auth + ownership check
- Set `completedAt = null` and `updatedAt = new Date()`
- `revalidatePath("/tasks")`

Validate `taskId` with zod (must be a valid UUID string).

> **Zod v4 UUID caveat:** `z.string().uuid()` enforces strict RFC 4122 (versions 1-8 only). Seed data uses non-standard UUIDs (e.g. `a0000000-0000-0000-0000-000000000001`) where the version field is `0000`, which fails validation silently. Use a regex pattern instead: `z.string().regex(/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/)`. Long-term fix: update seed data to use valid RFC 4122 v4 UUIDs.

### 2. Tasks Page — `app/(app)/tasks/page.tsx`

**Data fetching** (in the Server Component):
- Get session, resolve active home (same pattern as `app/(app)/layout.tsx`: cookie `homey_active_home` → DB lookup)
- Query all tasks where `homeId = activeHome.id`
- Derive status for each task using `date-fns`:
  - `completedAt` is not null → **Done**
  - `nextDue` is before today (`isPast` + not `isToday`) → **Overdue**
  - `nextDue` is today (`isToday`) → **Due Today**
  - `nextDue` is in the future OR `nextDue` is null → **Upcoming**
- Group into 4 arrays, compute counts for stats

**Layout** (from `.references/tasks.html`):

```
Page Header: "Tasks" title (DM Serif Display, 1.75rem)
  — No "Add Task" button in this pass (out of scope)

Stats Row: 3-column grid
  [Overdue: count] [Due Today: count] [Total Tasks: count]
  — Each is a white card with icon, number (DM Serif), label
  — Overdue icon: terracotta-light bg, terracotta color
  — Due Today icon: sage-light bg, sage-deep color
  — Total icon: cream-dark bg, warm-gray color

Sections (only render if section has tasks):
  Overdue section:
    — Header: terracotta dot + "Overdue" title + "N tasks" count badge
    — Task cards with terracotta left stripe

  Due Today section:
    — Header: sage dot + "Due Today" title + "N tasks" count badge
    — Task cards with sage left stripe

  Upcoming section:
    — Header: warm-gray-light dot + "Upcoming" title + "N tasks" count badge
    — Task cards with cream-dark left stripe

  Done section:
    — Header: sage dot + "Done" title + "N tasks" count badge
    — Task cards at 0.7 opacity, sage left stripe, strikethrough name
```

**Task card structure**:
```
[4px color stripe] [Card body] [Action button]

Card body:
  Top row: task name (600 weight) + frequency pill (if set)
  Meta row: status label (colored) + due date + calendar icon

Action button:
  Active tasks: "Mark Done" pill button (check icon)
  Done tasks: "Revert" pill button (undo icon)
```

**Frequency pill colors** per section:
- Overdue: terracotta-light bg, terracotta text
- Due Today: sage-light bg, sage-deep text
- Upcoming: cream-dark bg, warm-gray text
- Done: sage-light bg, sage-deep text

**Status label text**:
- Overdue: "Overdue" or "X days overdue" in terracotta
- Due Today: "Due today" in sage-deep
- Upcoming: "Due in X days" or "No due date" in warm-gray

**Due date format**: "Apr 4, 2026" style using `date-fns` `format(date, "MMM d, yyyy")`

### 3. Client component for action buttons

The page is a Server Component, but the Mark Done / Revert buttons need `onClick` handlers to call Server Actions. Create a small client component (e.g., `TaskActionButton`) that wraps a form with a hidden input for `taskId` and calls the appropriate action.

Use `useTransition` or form action for pending states (optional but nice: disable button while action runs).

### 4. Empty state

If there are zero tasks total, show the existing empty state design (already in the stub). Only show the full page when there's at least one task.

## Files to create/modify

- `app/(app)/tasks/page.tsx` — full rewrite (replace stub)
- `lib/actions/tasks.ts` — new file
- `components/tasks/TaskCard.tsx` — client component for task card with action button (optional extraction, can be inline)

## Visual Reference

Read `.references/tasks.html` **in full** before writing any UI code. This file contains the exact CSS and HTML structure. Extract actual values (padding, margin, gap, font-size, color codes, shadows, border-radius) directly from the file — do not approximate from the descriptions in this document.

The layout and card descriptions above are a **summary for human readers**. The HTML file is the **source of truth** for all visual details. When the two conflict, the HTML file wins.

## Decisions

- **No `getActiveHome()` helper extraction** unless the pattern is needed elsewhere in this phase. Inline the resolution logic in the page. If it gets messy, extract then.
- **No Add Task button / modal** — out of scope per DISCUSSION.md
- **No task detail page links** — cards are not clickable links in this pass
- **Sections with 0 tasks are hidden**, not shown empty
- **Animation**: Use the `fadeSlideUp` pattern from the mockup CSS for staggered section entrance
- **Schema is read-only this phase** — if the `tasks` table schema doesn't match what's expected (missing columns, different types), stop and flag to the user. Do not create or modify migrations.
- **Follow existing import patterns** — check how `app/(app)/layout.tsx` and `lib/actions/homes.ts` import auth, db, and cookies before writing new imports. Do not invent new import paths.
- **Active home resolution must match layout:** The `homey_active_home` cookie is not guaranteed to be set (it's only written on explicit home creation or selection). Any code resolving the active home — pages or server actions — must use the same fallback chain as `app/(app)/layout.tsx`: cookie → sort by `lastUsedAt` → first home. Do not fail if the cookie is missing.

## Error Handling

Both server actions return `{ success: true }` or `{ error: string }`. Never throw unhandled exceptions.
- `{ error: "Unauthorized" }` — auth/session failures
- `{ error: "Task not found" }` — missing or unowned tasks
- `{ error: "Invalid task ID" }` — Zod validation failures

## Verification

### Build Checks (must pass before proceeding)
1. `npx tsc --noEmit` — zero type errors
2. `npm run build` — page compiles, no build failures

### Playwright Verification (run against dev server using playwright-cli skill)
Start the dev server, then use the playwright-cli skill to automate these checks:

1. Navigate to `http://localhost:3000` and log in with demo user (demo@homey.local / password123)
2. Navigate to `/tasks` — page loads without errors
3. Assert the stats row shows 3 stat cards with numeric values
4. Assert section headers render for non-empty groups (Overdue, Due Today, Upcoming, Done)
5. Assert task cards display name, frequency pill (if set), and due date
6. Click "Mark Done" on a task in the Overdue section → assert it moves to the Done section and stats update
7. Click "Revert" on a task in the Done section → assert it returns to its correct section based on due date
8. Refresh the page → assert state persists (no client-only state)
9. Take a full-page screenshot and save to `.references/tasks-screenshot.png`

### Manual UAT (request human sign-off — do not mark phase complete without it)
Present the screenshot from step 9 alongside `.references/tasks.html` to the user and ask them to confirm visual fidelity: colors, typography, spacing, and card design match the reference.

**Do not mark this phase complete until all build checks pass, all Playwright checks pass, AND a human has confirmed visual fidelity from the screenshot.**

## References

- [DISCUSSION.md](./DISCUSSION.md) — feature spec, grouping rules, action definitions, scope exclusions
- `.references/tasks.html` — visual design reference (CSS + HTML structure)
- `app/(app)/layout.tsx` — active home resolution pattern (cookie + DB)
- `lib/actions/homes.ts` — Server Action patterns (auth guard, zod validation, revalidatePath)
