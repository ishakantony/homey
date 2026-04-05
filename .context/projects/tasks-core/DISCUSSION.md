# Tasks Core — Discussion Notes

**Date**: 2026-04-04

---

## What We're Building

The tasks feature is the first core feature of Homey. A homeowner needs a place to track maintenance tasks for their home — things like "replace HVAC filter", "clean gutters", "call aircon repair". Some tasks are recurring with known due dates, others are just things they want to remember to do someday without a specific timeline.

This first pass delivers: a `tasks` table in the database, seed data to populate it, and a working `/tasks` page that displays tasks grouped by urgency with the ability to mark them done or revert mistakes.

## User's Mental Model

A task starts as a standalone item — just a name and maybe some notes. It might or might not have a due date. It might or might not recur on a schedule. Over time, after the work gets done, the user may create a contractor and a service record, then link that service record back to the task. But at creation time, the task has no connection to contractors or service records.

Example flow: user creates a task "Call aircon repair" with no due date and no contractor (they're still searching). Later, someone comes to fix it. User then creates the contractor entry, creates a service record for that visit, and links it to the task.

## Deliverables

### 1. Database — `tasks` table
- `id` (UUID, PK)
- `homeId` (FK to `homes`, required — tasks are scoped per home)
- `name` (string, required)
- `notes` (text, optional)
- `frequency` (string, optional — simple label like "Weekly", "Monthly", "Quarterly", "Every 6 months", "Yearly")
- `nextDue` (date, optional — tasks can exist without a due date)
- `completedAt` (timestamp, nullable — null means not done)
- `serviceRecordId` (FK, nullable — placeholder for future linking, not used in this pass)
- `createdAt`, `updatedAt` timestamps

### 2. Seed Data
- Create original tasks (not the ones from the HTML mockup)
- Include a mix of: overdue tasks, tasks due today, upcoming tasks, and tasks with no due date
- Seed into the first home in the database

### 3. `/tasks` Page — List View
- **Stats bar** at the top: Overdue count, Due Today count, Total Tasks count
- **Grouped sections** in this order:
  1. **Overdue** — tasks where `nextDue` is before today and `completedAt` is null
  2. **Due Today** — tasks where `nextDue` is today and `completedAt` is null
  3. **Upcoming** — tasks where `nextDue` is in the future OR `nextDue` is null, and `completedAt` is null. No-date tasks go here to instill urgency.
  4. **Done** — tasks where `completedAt` is not null, shown at the bottom
- Each task card shows: name, frequency label (if set), due date status label, due date
- Match the visual style from `.references/tasks.html` mockup

### 4. Actions
- **Mark Done** button on each active task — sets `completedAt` to now, moves task to Done section
- **Revert** button on each done task — clears `completedAt`, moves task back to its appropriate section

## Decisions

- **No priority field** — not needed
- **No contractor link on tasks** — tasks are standalone; contractors connect via service records
- **No rrule** — frequency is a simple string label for now. rrule adds complexity for computing next due dates and is deferred until we need automatic rescheduling on task completion
- **No-date tasks grouped as Upcoming** — rather than a separate "Someday" section, keeps things simple and maintains urgency

## Not in Scope

- Add Task modal / creation UI
- Task detail page (`/tasks/[slug]`)
- rrule recurrence computation
- Service record linking (FK exists but unused this pass)
- Edit/delete task UI

## References

- [Drizzle + PostgreSQL: Migrations, Seeding & Reset](../../researches/drizzle-postgres-migrations-seeding.md) — covers migration workflow, idempotent seeding patterns (`onConflictDoNothing`), reset strategies, and npm script setup. Use this for the schema migration and seed script implementation.
