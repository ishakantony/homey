# Phase 3: Core Domain - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-04
**Phase:** 03-core-domain
**Areas discussed:** Task recurrence & status, Task completion flow, Reminders configuration, Contractors & service records, Form flows & navigation

---

## Task recurrence & status

| Option | Description | Selected |
|--------|-------------|----------|
| rrule string | Store rrule string as-is. Simple, flexible. Example: 'FREQ=MONTHLY;INTERVAL=3' | ✓ |
| Frequency + interval | Separate fields: frequency (daily/weekly/etc) + interval (number). More queryable but less flexible | |
| Full structured | Frequency + interval + optional day-of-week/month. Most structured, most complex | |

**User's choice:** rrule string
**Notes:** rrule library already decided in stack. Simple, flexible storage.

| Option | Description | Selected |
|--------|-------------|----------|
| On creation & completion | Store nextDue on task creation. Re-calculate when marking done. Simpler, requires nextDue column. | |
| On read only | Calculate nextDue on read from rrule. No nextDue column. Pure but slower on list views. | |
| Hybrid (recommended) | Store nextDue, recalculate on task save + completion. Optimized for list views with rrule flexibility. | ✓ |

**User's choice:** Hybrid (recommended)
**Notes:** Optimized for list views while keeping rrule flexibility.

| Option | Description | Selected |
|--------|-------------|----------|
| Compare nextDue to today | Compare nextDue to today using date-fns (isPast, isToday, isFuture). Clear, explicit. | ✓ |
| Stored status column | Computed status column, updated daily. Fast queries but requires scheduled updates. | |
| Computed on save | Computed status column, updated on task save. Optimized but potentially stale. | |

**User's choice:** Compare nextDue to today
**Notes:** Clear, explicit status calculation. No scheduled updates needed.

| Option | Description | Selected |
|--------|-------------|----------|
| Mark done, no reset | Task marked done, stays done. No new due date. Simple, clear. | ✓ |
| Mark done, no next due | Same as recurring: mark done, no next occurrence. Consistent behavior. | |
| Delete task | Delete task entirely. Clean but loses history. | |

**User's choice:** Mark done, no reset
**Notes:** Non-recurring tasks marked done stay done.

---

## Task completion flow

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, auto-reset | Calculate next due date from rrule and update task. Task stays active. | ✓ |
| No, manual create | Mark task as done. User creates new task for next occurrence manually. | |
| Prompt user (recommended) | Prompt user: 'Mark done and schedule next' or 'Mark done only'. | |

**User's choice:** Yes, auto-reset
**Notes:** Recurring tasks automatically reset to next occurrence on completion.

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, optional prompt | Show checkbox/prompt: 'Create service record?' with pre-filled contractor/cost/date. | |
| Yes, always show | Always show service record form after marking done. Can skip/cancel. | |
| No prompt | No prompt. Service records created separately from Records page. | ✓ |

**User's choice:** No prompt
**Notes:** Service records created separately, not prompted on task completion.

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, detail page | /tasks/{id} route shows full task info, history, edit options. Matches mockup. | ✓ |
| No, inline edit | Inline edit or modal. No separate detail page. Simpler navigation. | |
| Read-only detail | Detail page shows read-only info. Edit via modal on list page. | |

**User's choice:** Yes, detail page
**Notes:** Task detail page per mockup.

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, show recent | Show Done section with recent completed tasks. Matches mockup's hidden done section. | ✓ |
| No, fade out | Completed tasks fade out and disappear. No done section shown. | |
| Yes, all completed | Completed tasks move to Done section and stay there. | |

**User's choice:** Yes, show recent
**Notes:** Done section shows recent completed tasks.

---

## Reminders configuration

| Option | Description | Selected |
|--------|-------------|----------|
| One | One reminder per task (e.g., '3 days before'). Simple. | |
| Multiple (recommended) | Multiple reminders (e.g., '1 week before', '3 days before', 'day of'). More flexible. | ✓ |
| Unlimited | User can add unlimited reminders per task. Most flexible but more complex. | |

**User's choice:** Multiple (recommended)
**Notes:** Users can configure multiple reminders per task.

| Option | Description | Selected |
|--------|-------------|----------|
| Preset only | Dropdown with presets: 'On the day', '1 day before', '3 days before', '1 week before'. Simple. | |
| Custom days only | Number input: 'X days before due'. Flexible. Any positive integer. | |
| Preset + custom (recommended) | Dropdown with presets + 'Custom' option that shows number input. Best of both. | ✓ |

**User's choice:** Preset + custom (recommended)
**Notes:** Flexible offset selection with presets for common cases.

| Option | Description | Selected |
|--------|-------------|----------|
| Task detail only | Show in task detail page only. Tasks list shows due date only. | |
| List + detail | Show in task detail and as subtitle in task list. '3d reminder' pill. | ✓ |
| Notifications area | Dedicated notifications section/area on tasks page. 'Reminders' heading. | |

**User's choice:** List + detail
**Notes:** Reminders appear as subtitle pills in list and in detail page.

| Option | Description | Selected |
|--------|-------------|----------|
| Add one at a time | Single 'Add reminder' button that opens inline reminder fields. One at a time. | |
| Fixed 3 slots | Multiple reminder fields always visible (3 rows). 'Reminder 1', 'Reminder 2', 'Reminder 3'. | |
| Dynamic list (recommended) | Dynamic list of reminders. 'Add reminder' button adds new row. Delete icon to remove. | ✓ |

**User's choice:** Dynamic list (recommended)
**Notes:** Flexible reminder configuration with add/remove functionality.

---

## Contractors & service records

| Option | Description | Selected |
|--------|-------------|----------|
| 2-column grid | 2-column card grid per mockup. Cards show avatar, name, trade, contact info, records count. Visual. | |
| List view | Vertical list of contractors. Each row shows avatar, name, trade, contact info. More dense. | |
| Responsive (list→grid) | List on desktop, grid on mobile (responsive). Best of both. | ✓ |

**User's choice:** Responsive (list→grid)
**Notes:** Responsive layout: list on desktop, 2-column grid on mobile.

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, detail page | /contractors/{id} route with full info, contact buttons, service records history. Matches mockup. | ✓ |
| No, edit modal | Inline edit modal. No separate detail page. Simpler navigation. | |
| Read-only detail | Detail page shows read-only info. Edit via modal on list page. | |

**User's choice:** Yes, detail page
**Notes:** Contractor detail page with full info and service records.

| Option | Description | Selected |
|--------|-------------|----------|
| List by date | Vertical list by date. Each row: date, task, contractor, cost. Chronological. | ✓ |
| Card groups | Cards grouped by month/year. Visual, organized. | |
| Table view | Table with columns: Date, Task, Contractor, Cost. Data-heavy. | |

**User's choice:** List by date
**Notes:** Service records displayed as chronological list by date.

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, detail page | /records/{id} route with full record details, linked task, contractor info. | ✓ |
| No, inline edit | Inline edit in records list. No separate detail page. Simpler. | |
| Read-only detail | Detail page shows read-only info. Edit via modal on list page. | |

**User's choice:** Yes, detail page
**Notes:** Service record detail page with full details.

---

## Form flows & navigation

| Option | Description | Selected |
|--------|-------------|----------|
| Modal (recommended) | Modal dialog per mockup. Task list stays visible. Good for quick add/edit. | ✓ |
| Separate page | /tasks/new and /tasks/{id}/edit routes. Dedicated pages. Better for complex forms. | |
| Hybrid | Modal for create, separate page for edit. Hybrid approach. | |

**User's choice:** Modal (recommended)
**Notes:** Create/edit task forms in modal dialogs per mockup.

| Option | Description | Selected |
|--------|-------------|----------|
| Card clickable | Click anywhere on task card opens detail. Full card is clickable. | ✓ |
| Name link only | Only the task name is clickable. Mark done button separate. | |
| Menu option | Three-dot menu on task card with 'View details' option. | |

**User's choice:** Card clickable
**Notes:** Full task card is clickable to open detail page.

| Option | Description | Selected |
|--------|-------------|----------|
| Dropdown (recommended) | Contractor dropdown in task form. Select from existing contractors per home. Easy. | ✓ |
| Searchable dropdown | Searchable contractor dropdown. Better for many contractors. | |
| None (link later) | No contractor link on task creation. Add link on task detail page or edit. | |

**User's choice:** Dropdown (recommended)
**Notes:** Contractor selection via dropdown in task form.

| Option | Description | Selected |
|--------|-------------|----------|
| Two dropdowns | Two dropdowns: Task (optional) + Contractor (optional). Select independently. | ✓ |
| Task-first | Start with task dropdown. If task has contractor, auto-select it. Can change. | |
| Contractor-first | Start with contractor dropdown. Filter tasks by that contractor. Contextual. | |

**User's choice:** Two dropdowns
**Notes:** Independent task and contractor dropdowns for service record creation.

---

## the agent's Discretion

Areas where user deferred to the agent's discretion:
- Exact date/time format for nextDue display in UI
- Maximum number of reminders per task before UI complexity concerns
- Service record list pagination or load more behavior (if many records)
- Contractor avatar initials color scheme (mockup shows trade-specific colors)
- Animation timing for task card fade-out when marking done

---

## Deferred Ideas

None — discussion stayed within phase scope
