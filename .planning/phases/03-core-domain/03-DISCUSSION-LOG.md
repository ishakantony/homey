# Phase 3: Core Domain - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-04
**Phase:** 03-core-domain
**Areas discussed:** Task completion flow, Recurrence & reminders UI, Contractor identity fields, Service record linking

---

## Task Completion Flow

### Q1: Service record prompt on task completion

| Option | Description | Selected |
|--------|-------------|----------|
| Modal dialog | Centered modal with pre-filled fields, dismiss to skip | ✓ |
| Inline expand | Task row expands to reveal service record fields | |
| Toast + link | Toast notification with clickable "Add service record?" link | |

**User's choice:** Modal dialog
**Notes:** Clean separation from task list preferred.

### Q2: Pre-select linked contractor

| Option | Description | Selected |
|--------|-------------|----------|
| Pre-fill linked contractor | If task has linked contractor, pre-select in form | ✓ |
| Always start blank | No contractor pre-selected, user always picks | |

**User's choice:** Pre-fill linked contractor
**Notes:** Saves time for the common case.

### Q3: Post-completion navigation

| Option | Description | Selected |
|--------|-------------|----------|
| Stay on task list | Task resets in-place, supports batch completions | ✓ |
| Go to task detail | Navigate to task detail showing updated next due date | |

**User's choice:** Stay on task list
**Notes:** Smooth for marking several tasks done in a row.

### Q4: Completion feedback

| Option | Description | Selected |
|--------|-------------|----------|
| Brief animation + toast | Sage flash on card, toast with next due date | ✓ |
| Just update the date | Silent date update, no visual feedback | |
| You decide | Claude picks during implementation | |

**User's choice:** Brief animation + toast
**Notes:** Visual but not disruptive.

---

## Recurrence & Reminders UI

### Q1: Recurrence frequency configuration

| Option | Description | Selected |
|--------|-------------|----------|
| Dropdown + custom interval | Presets (Daily/Weekly/Monthly/Yearly) plus "Custom" with interval inputs | ✓ |
| All-custom input | Always show "Every [N] [unit]" inputs | |
| Calendar-style picker | Visual calendar pattern selection | |

**User's choice:** Dropdown + custom interval
**Notes:** Covers common cases fast, power users get flexibility. Stored as rrule string.

### Q2: Multiple reminders configuration

| Option | Description | Selected |
|--------|-------------|----------|
| Add/remove chips | Pill chips with "+ Add reminder" button and small picker | ✓ |
| Preset checkboxes | Fixed list of common offsets with checkboxes | |
| Single dropdown per reminder | One dropdown per slot with "+ Add another" | |

**User's choice:** Add/remove chips
**Notes:** Clean, visual, supports multiple reminders naturally.

### Q3: Default reminders for new tasks

| Option | Description | Selected |
|--------|-------------|----------|
| Default: "On the day" | Auto-add one reminder on due date | ✓ |
| Start with no reminders | Zero reminders until explicitly added | |
| You decide | Claude picks | |

**User's choice:** Default: "On the day"
**Notes:** Ensures no task is silently missed.

### Q4: Form field visibility

| Option | Description | Selected |
|--------|-------------|----------|
| All visible | Frequency and reminders always shown in form | ✓ |
| Expandable section | Hidden behind "Schedule" toggle | |

**User's choice:** All visible
**Notes:** Core fields, not advanced options.

---

## Contractor Identity Fields

### Q1: Identity field presentation

| Option | Description | Selected |
|--------|-------------|----------|
| Separate "Identity" section | Grouped under "Visitor Record Details" header, always visible | ✓ |
| Mixed with other fields | Flat form, no grouping | |
| Collapsible section | Hidden behind expandable toggle | |

**User's choice:** Separate "Visitor Record Details" section
**Notes:** Makes the purpose clear for managed property environments.

### Q2: Service records on contractor detail

| Option | Description | Selected |
|--------|-------------|----------|
| Inline section below details | "Service History" section below contact info | ✓ |
| Tab navigation | Separate "Details" and "Service History" tabs | |
| You decide | Claude picks | |

**User's choice:** Inline section below details
**Notes:** Simple scrollable page, no tab switching.

### Q3: Trade selection

| Option | Description | Selected |
|--------|-------------|----------|
| Dropdown from seeded list | Standard dropdown from tradeCategories table | ✓ |
| Searchable combobox | Filterable dropdown for long lists | |
| You decide | Claude picks | |

**User's choice:** Dropdown from seeded list
**Notes:** Straightforward, consistent data.

---

## Service Record Linking

### Q1: Linking mechanism

| Option | Description | Selected |
|--------|-------------|----------|
| Optional dropdowns | Two optional dropdowns: "Linked task" and "Contractor" | ✓ |
| Smart suggestions | Suggest matches based on recent activity | |
| No explicit linking UI | Only linked via task completion or contractor page | |

**User's choice:** Optional dropdowns
**Notes:** Simple, explicit, no magic.

### Q2: Creation entry points

| Option | Description | Selected |
|--------|-------------|----------|
| Records list page | "Add record" button, standalone by default | ✓ |
| Task completion modal | Pre-fills task + linked contractor | ✓ |
| Contractor detail page | Pre-fills contractor field | ✓ |
| Task detail page | Pre-fills task + linked contractor | ✓ |

**User's choice:** All four entry points
**Notes:** Full coverage — user can log work from the most natural context.

### Q3: Cost field format

| Option | Description | Selected |
|--------|-------------|----------|
| Simple number input | Plain numeric input, no formatting | ✓ |
| Currency-formatted input | With currency symbol and separators | |
| You decide | Claude picks | |

**User's choice:** Simple number input
**Notes:** No currency complexity for MVP.

---

## Claude's Discretion

- Database schema design for tasks, contractors, service_records, task_reminders tables
- rrule integration specifics
- Form validation and error display
- Task list card design and density
- Empty state transitions
- Loading states and optimistic updates
- Task detail page layout
- Responsive behavior

## Deferred Ideas

None — discussion stayed within phase scope
