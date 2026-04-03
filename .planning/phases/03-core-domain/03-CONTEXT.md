# Phase 3: Core Domain - Context

**Gathered:** 2026-04-04
**Status:** Ready for planning

<domain>
## Phase Boundary

Users can fully manage maintenance tasks with recurrence, manage contractors with identity fields, and log service records — completing the full product value loop. Tasks are scoped to the currently selected home. Contractors and service records are also per-home. This phase delivers CRUD for tasks, contractors, and service records with the recurrence engine, status calculation, and linking between these entities.

</domain>

<decisions>
## Implementation Decisions

### Task recurrence & status
- **D-01:** Store recurrence rule as rrule string in tasks table (e.g., "FREQ=MONTHLY;INTERVAL=3")
- **D-02:** Calculate and store nextDue date on task creation and on completion (hybrid approach)
- **D-03:** Derive task status (pending/due/overdue) by comparing nextDue to today using date-fns (isPast, isToday, isFuture)
- **D-04:** Non-recurring tasks marked as done stay done with no next due date (no reset)

### Task completion flow
- **D-05:** Marking a recurring task done automatically resets it to its next occurrence based on the rrule
- **D-06:** No prompt to create service record when marking a task done — service records created separately
- **D-07:** Clicking a task card opens the task detail page at /tasks/{id} (task-detail.html mockup)
- **D-08:** Completed tasks show in a "Done" section on the tasks page displaying recent completed tasks only

### Reminders configuration
- **D-09:** Users can configure multiple reminders per task
- **D-10:** Reminder offsets use preset + custom options (dropdown with presets like "On the day", "1 day before", "3 days before", "1 week before" + "Custom" option that shows number input)
- **D-11:** Reminders appear in task list as subtitle pills (e.g., "3d reminder") and in task detail page
- **D-12:** Create/edit task form shows dynamic list of reminders — "Add reminder" button adds new rows, delete icon to remove each

### Contractors & service records
- **D-13:** Contractors displayed in responsive layout: list view on desktop, 2-column grid on mobile
- **D-14:** Clicking a contractor card opens contractor detail page at /contractors/{id} with full info and service records history
- **D-15:** Service records displayed as vertical list by date (chronological) on the Records page
- **D-16:** Service records have separate detail page at /records/{id} with full record details

### Form flows & navigation
- **D-17:** Create/edit task forms are in modal dialogs per mockup (not separate pages)
- **D-18:** Task cards are fully clickable — clicking anywhere opens the task detail page
- **D-19:** Link contractor to task via dropdown in task form (select from existing contractors per home)
- **D-20:** Create service record with two independent dropdowns: Task (optional) + Contractor (optional)

### the agent's Discretion
- Exact date/time format for nextDue display in UI
- Maximum number of reminders per task before UI complexity concerns
- Service record list pagination or load more behavior (if many records)
- Contractor avatar initials color scheme (mockup shows trade-specific colors)
- Animation timing for task card fade-out when marking done

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Design mockups
- `.references/tasks.html` — Full tasks page mockup: sidebar, topbar, stats row, task cards in sections (overdue/due today/upcoming), done section, add task modal with form fields, custom date picker, frequency select
- `.references/task-detail.html` — Task detail page: back link, detail card with task info, status badges, frequency pill, due date, contractor link, mark done button, history section
- `.references/contractors.html` — Contractors page: stats row, contractor cards (responsive list→grid), contractor detail modal, add contractor modal with form fields (trade select, contact info, vehicle plate, ID number)
- `.references/records.html` — Service records page: stats row, records list by date, add record modal with task/contractor dropdowns

### Project requirements
- `.planning/REQUIREMENTS.md` — TASK-01 through TASK-09, CONT-01 through CONT-06, SRVC-01 through SRVC-06 (full requirements for core domain)
- `.planning/PROJECT.md` — Tech stack constraints (Next.js, PostgreSQL, Drizzle, Better Auth, Tailwind), design system details, key decisions (contractors scoped per home, predefined trade list)

### Stack documentation
- `CLAUDE.md` §Technology Stack — Drizzle ORM schema patterns, Better Auth session access, Zod validation, rrule library (2.8.1), date-fns (4.1.0) for date comparison

### Prior phase context
- `.planning/phases/02-home-management/02-CONTEXT.md` — Phase 2 decisions: sidebar layout, app shell with home context, useActionState wrapper pattern, Server Actions with auth checks, form styling specs

### Prior phase implementation
- `lib/db/schema.ts` — Existing schema pattern with homes table, tradeCategories enum, user.id as text type
- `lib/actions/homes.ts` — Server Action pattern: auth check, Zod validation, DB insert/update/delete, redirect, revalidatePath
- `app/(app)/layout.tsx` — App layout: home guard, resolve active home from cookie → lastUsedAt → first
- `app/(pre-app)/create-home/page.tsx` — Form pattern: useActionState, inline error display, form inputs with cream background, sage focus ring

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `app/(app)/layout.tsx` — Auth guard pattern, home resolution from cookie/DB, active home context for all (app) pages
- `lib/actions/homes.ts` — Server Action template: auth check, Zod validation, DB operations, redirect, revalidatePath
- `lib/db/schema.ts` — Drizzle schema exports, pgTable pattern, uuid/text types, timestamp defaults, existing homes table and tradeCategories enum
- `app/globals.css` — Design tokens from Tailwind v4 @theme block: bg-cream, text-sage-deep, text-charcoal, etc.
- Components from mockups (need to be created): HomeTypeGrid, custom date picker, custom select dropdown, modal patterns

### Established Patterns
- Route groups: `(auth)` for unauthenticated, `(app)` for authenticated, `(pre-app)` for home selector/create-home
- Server-side auth check: `auth.api.getSession({ headers: await headers() })` with redirect on failure
- Drizzle schema-as-code: pgTable(), uuid(), text(), timestamp(), pgEnum()
- Zod validation in Server Actions with safeParse, error extraction via flatten().fieldErrors
- useActionState pattern: wrapper function matching (prevState, formData) signature for compatibility
- Form styling: cream background inputs (0.8rem 1.1rem padding), 14px border-radius, sage focus ring (0 0 0 3px rgba(124, 154, 130, 0.12))

### Integration Points
- `app/(app)/tasks/page.tsx` — Currently empty state, needs full tasks list implementation with sections
- `app/(app)/contractors/page.tsx` — Currently empty state, needs contractor grid/list
- `app/(app)/records/page.tsx` — Currently empty state, needs service records list
- Schema additions needed: tasks, contractors, serviceRecords, taskReminders tables
- New Server Actions: tasks CRUD, contractors CRUD, serviceRecords CRUD, task completion with rrule reset
- New routes: /tasks/{id}, /contractors/{id}, /records/{id} (detail pages)

</code_context>

<specifics>
## Specific Ideas

- Task cards show 4px left border color-coded by status: terracotta (overdue), sage (due today), cream-dark (upcoming), sage (done) — per mockup
- Contractor cards show initials avatar with trade-specific background colors (HVAC/sage-light, Pest Control/terracotta-light, etc.) — per mockup
- Service records list by date with task name, contractor name, cost, notes — chronological order
- Mark done button on task card uses outline border style with hover to sage — per mockup
- Task detail page shows history section with completed instances and dates
- Custom date picker matches mockup: month/year header, nav arrows, weekday labels, day grid with today highlight
- Dynamic reminder list in form: "Add reminder" button adds row, each row has delete icon, preset/custom offset dropdown

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 03-core-domain*
*Context gathered: 2026-04-04*
