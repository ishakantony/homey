# Phase 3: Core Domain - Context

**Gathered:** 2026-04-04
**Status:** Ready for planning

<domain>
## Phase Boundary

Maintenance tasks with configurable recurrence, contractors with identity/visitor fields, and service records — completing the full product value loop. Users can fully manage all three entities with CRUD, link them together, and mark tasks done with optional service record creation. Dashboard and notifications are Phase 4.

</domain>

<decisions>
## Implementation Decisions

### Task completion flow
- **D-01:** When marking a task done, a modal dialog appears asking "Create a service record?" with pre-filled fields (contractor, date, task name). User can fill in cost/notes and save, or dismiss to skip.
- **D-02:** If the task has a linked contractor, the service record form pre-selects that contractor. User can change it.
- **D-03:** After completing a task and dismissing the modal, user stays on the task list. Task resets to next occurrence in-place — supports batch completions.
- **D-04:** Task completion shows a brief sage flash animation on the card, then a subtle toast: "Task completed — next due [date]".

### Recurrence configuration
- **D-05:** Recurrence uses a dropdown with presets (Daily, Weekly, Monthly, Yearly) plus a "Custom" option that reveals interval inputs ("Every [N] [unit]"). Stored as rrule string in the database.
- **D-06:** Frequency and reminders are always visible in the task create/edit form — they are core fields, not advanced options hidden behind a toggle.

### Task reminders
- **D-07:** Reminders displayed as add/remove pill chips (e.g., "3 days before", "On the day"). An "+ Add reminder" button opens a small picker: [N] [days/weeks] before due date.
- **D-08:** New tasks automatically get one default reminder: "On the day" (due date). User can remove it or add more.

### Contractor identity fields
- **D-09:** Vehicle number and national ID/passport fields are grouped under a separate "Visitor Record Details" section header in the contractor form. Always visible, visually distinct from standard contact info (name, phone, email, trade, notes).
- **D-10:** Contractor detail page shows contact info at top, then a "Service History" section below listing all linked service records inline. No tabs.

### Contractor trade selection
- **D-11:** Trade selection uses a standard dropdown populated from the tradeCategories table (already seeded). No free-text custom trades in MVP.

### Service record linking
- **D-12:** Service record form has two optional dropdown fields: "Linked task" (home's tasks) and "Contractor" (home's contractors). Both start empty for standalone records.
- **D-13:** Service records can be created from four entry points: (1) Records list page ("Add record" button), (2) Task completion modal (pre-fills task + linked contractor), (3) Contractor detail page (pre-fills contractor), (4) Task detail page (pre-fills task + linked contractor).
- **D-14:** Cost field is a simple numeric input — no currency symbol, no formatting. Stored as decimal in the DB.

### Claude's Discretion
- Database schema design for tasks, contractors, service_records, and task_reminders tables
- rrule integration specifics (parsing, next occurrence calculation, edge cases)
- Form validation rules and error display patterns
- Task list card design and information density
- Empty state transitions (replacing Phase 2 empty-state shells with real list views)
- Loading states and optimistic updates
- Task detail page layout
- Responsive behavior for forms and list views

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Design mockups
- `.references/tasks.html` — Tasks list page mockup: task cards, status badges, list layout
- `.references/task-detail.html` — Task detail page mockup: full task view with fields, actions
- `.references/contractors.html` — Contractors list page mockup: contractor cards, trade badges
- `.references/records.html` — Service records list page mockup: record entries, linked entities

### Project requirements
- `.planning/REQUIREMENTS.md` — TASK-01 through TASK-09, CONT-01 through CONT-06, SRVC-01 through SRVC-06, UI-06
- `.planning/PROJECT.md` — Tech stack constraints, contractor field rationale (visitor records for managed properties), key decisions (contractors scoped per home, predefined trade list, no completion history in MVP)

### Stack documentation
- `CLAUDE.md` §Technology Stack — rrule 2.8.1 for recurrence, date-fns 4.1.0 for date arithmetic, Zod for validation, Drizzle schema patterns
- `CLAUDE.md` §Stack Patterns — rrule string storage, nextDue field computation, status derivation (pending/due/overdue via date-fns)

### Prior phase context
- `.planning/phases/01-foundation/01-CONTEXT.md` — Design system decisions, form styling specs, auth error display patterns
- `.planning/phases/02-home-management/02-CONTEXT.md` — Homes schema, Server Actions pattern, sidebar layout, active home cookie tracking

### Existing schema
- `lib/db/schema.ts` — Current schema: homes table (uuid PK, text userId FK), tradeCategories table (uuid PK, varchar name). New tables extend this file.
- `lib/db/auth-schema.ts` — Auth tables with text user IDs — FK references must use text() type

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `lib/actions/homes.ts` — Server Actions pattern for CRUD operations. Tasks, contractors, and service records will follow the same pattern.
- `lib/db/schema.ts` — Schema file with homes + tradeCategories. New tables (tasks, contractors, serviceRecords, taskReminders) added here.
- `lib/db/seed.ts` — Seed script for trade categories. Already populates the tradeCategories table used by contractor trade dropdown.
- `components/ui/BackgroundOrbs.tsx` — Extracted background component (used in pre-app pages, not in sidebar layout).
- `app/(app)/layout.tsx` — Authenticated app shell with sidebar. All Phase 3 pages render inside this layout.

### Established Patterns
- Route groups: `(auth)` for unauthenticated, `(pre-app)` for home setup, `(app)` for authenticated app pages
- Server-side auth via `auth.api.getSession({ headers: await headers() })` with redirect on failure
- Active home from `homey_active_home` cookie — all queries scoped to this home ID
- Drizzle schema: `pgTable()`, `uuid()` PKs, `text()` for auth FKs, `timestamp()` defaults
- Server Actions in `lib/actions/` for data mutations

### Integration Points
- `app/(app)/tasks/page.tsx` — Currently empty-state shell, becomes the real tasks list
- `app/(app)/contractors/page.tsx` — Currently empty-state shell, becomes the real contractors list
- `app/(app)/records/page.tsx` — Currently empty-state shell, becomes the real service records list
- Sidebar nav already links to `/tasks`, `/contractors`, `/records` — routes exist, just need real content

</code_context>

<specifics>
## Specific Ideas

- Task completion modal should feel lightweight — not a full form page, just a quick "log this service?" prompt with pre-filled fields
- Reminder chips should use the existing pill button style (charcoal bg, rounded) but smaller — think tag/chip size
- Contractor "Visitor Record Details" section header helps managed-property users understand why vehicle/ID fields exist
- Service record entry points (4 places) ensure the user can always log work from the most natural context

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 03-core-domain*
*Context gathered: 2026-04-04*
