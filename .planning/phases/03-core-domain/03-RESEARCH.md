# Phase 3: Core Domain - Research

**Researched:** 2026-04-04
**Domain:** Maintenance tasks with recurrence (rrule), contractors with identity fields, service records — full CRUD with cross-entity linking
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01:** When marking a task done, a modal dialog appears asking "Create a service record?" with pre-filled fields (contractor, date, task name). User can fill in cost/notes and save, or dismiss to skip.
- **D-02:** If the task has a linked contractor, the service record form pre-selects that contractor. User can change it.
- **D-03:** After completing a task and dismissing the modal, user stays on the task list. Task resets to next occurrence in-place — supports batch completions.
- **D-04:** Task completion shows a brief sage flash animation on the card, then a subtle toast: "Task completed — next due [date]".
- **D-05:** Recurrence uses a dropdown with presets (Daily, Weekly, Monthly, Yearly) plus a "Custom" option that reveals interval inputs ("Every [N] [unit]"). Stored as rrule string in the database.
- **D-06:** Frequency and reminders are always visible in the task create/edit form — they are core fields, not advanced options hidden behind a toggle.
- **D-07:** Reminders displayed as add/remove pill chips (e.g., "3 days before", "On the day"). An "+ Add reminder" button opens a small picker: [N] [days/weeks] before due date.
- **D-08:** New tasks automatically get one default reminder: "On the day" (due date). User can remove it or add more.
- **D-09:** Vehicle number and national ID/passport fields are grouped under a separate "Visitor Record Details" section header in the contractor form. Always visible, visually distinct from standard contact info.
- **D-10:** Contractor detail page shows contact info at top, then a "Service History" section below listing all linked service records inline. No tabs.
- **D-11:** Trade selection uses a standard dropdown populated from the tradeCategories table (already seeded). No free-text custom trades in MVP.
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

### Deferred Ideas (OUT OF SCOPE)

None — discussion stayed within phase scope
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| TASK-01 | User can create a maintenance task (name, description, frequency, due date, linked contractor) | Schema design, Drizzle insert pattern, Zod validation, Server Action pattern |
| TASK-02 | Task supports recurrence frequencies: daily, weekly, monthly, yearly, custom interval | rrule 2.8.1 API: RRule constructor, freq options, interval, toString() for storage |
| TASK-03 | Task status is auto-calculated: pending, due, overdue (based on due date) | date-fns: isToday(), isPast(), isFuture() applied to nextDue column |
| TASK-04 | User can mark a task as done — task resets to next occurrence based on frequency | rrule.after(new Date()) to compute nextDue; Server Action updates nextDue + completedAt |
| TASK-05 | When marking a task done, user can optionally create a service record | Task completion modal (Client Component) triggers service record creation Server Action |
| TASK-06 | User can edit a maintenance task | Server Action update pattern (same as homes.ts updateHome) |
| TASK-07 | User can delete a maintenance task | Server Action delete pattern with homeId scoping |
| TASK-08 | User can configure multiple reminders per task | taskReminders child table; reminder pills in form are client-managed state |
| TASK-09 | Tasks are scoped to the currently selected home | homeId FK on tasks table; all queries include eq(tasks.homeId, activeHomeId) |
| CONT-01 | User can add contractor (name, phone, email, trade, vehicle number, national ID/passport, notes) | contractors schema with all fields; tradeId FK to tradeCategories |
| CONT-02 | Contractors are scoped per home | homeId FK on contractors table |
| CONT-03 | Contractor trade selected from predefined list | tradeCategories already seeded; dropdown populated from DB |
| CONT-04 | User can edit a contractor's details | Server Action update pattern |
| CONT-05 | User can delete a contractor | Server Action delete with homeId guard |
| CONT-06 | User can view a contractor's linked service records | Drizzle join: serviceRecords WHERE contractorId = X on contractor detail page |
| SRVC-01 | User can create a service record linked to a task and/or contractor | serviceRecords schema with nullable taskId and contractorId FKs |
| SRVC-02 | User can create an ad hoc service record (standalone) | Same form, both FKs left null |
| SRVC-03 | Service record has: linked contractor (optional), linked task (optional), cost, date, notes | Schema columns: contractorId nullable, taskId nullable, cost numeric, serviceDate date, notes text |
| SRVC-04 | User can view all service records for current home | Query serviceRecords WHERE homeId = activeHomeId with joins for task/contractor names |
| SRVC-05 | User can edit a service record | Server Action update |
| SRVC-06 | User can delete a service record | Server Action delete with homeId guard |
</phase_requirements>

---

## Summary

Phase 3 implements three tightly related entities — maintenance tasks, contractors, and service records — that form the core product value of Homey. The primary technical challenge is the recurrence engine: tasks store their frequency as an rrule string and a computed `nextDue` date column; on completion, the Server Action parses the stored rrule, calls `rrule.after(new Date())` to get the next date, and writes it back. All status derivation (pending / due / overdue) happens at read time using date-fns comparisons against `nextDue`, not stored state.

The second challenge is cross-entity linking. Service records reference tasks and contractors via nullable FK columns. All three entities need to be query-joinable so that (a) a contractor detail page can show its service history inline, and (b) the service record form can show name-labeled dropdowns scoped to the active home. The Drizzle `leftJoin` pattern with explicit column selection handles this cleanly.

All three entity sets follow the exact Server Actions pattern established in Phase 2 (`lib/actions/homes.ts`): Zod validation, homeId scoping from cookie, `eq() + and()` guards, `revalidatePath()` after mutations. The task completion modal is the only pattern that breaks new ground — it requires a Client Component that conditionally renders after the Server Action confirms task completion, collects optional service record fields, and fires a second Server Action.

**Primary recommendation:** Build schema first (one migration), then implement entities in order: tasks → contractors → service records. Task completion modal is the most complex interaction — plan it as a distinct sub-task within the tasks implementation.

---

## Standard Stack

All packages already installed. No new dependencies needed for this phase.

### Core (already installed)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| rrule | 2.8.1 | Parse rrule strings, compute next occurrence dates | iCalendar RFC 5545 implementation; handles month-end, leap year edge cases custom logic gets wrong |
| date-fns | 4.1.0 | Date comparison for status derivation, display formatting | ESM-native, tree-shakeable, immutable, TypeScript-first |
| drizzle-orm | 0.45.2 | Schema definitions, type-safe queries, joins | Already the project ORM; numeric() for cost, date() for nextDue |
| zod | 4.3.6 | Validate Server Action inputs before DB writes | Already the project validator; same pattern as homes.ts |
| better-auth | 1.5.6 | Session auth for Server Actions | Already configured |

### No New Installations Required

All libraries needed for Phase 3 are already in `package.json`. The implementation is purely additive schema + code.

---

## Architecture Patterns

### Recommended Project Structure

```
lib/
├── db/
│   └── schema.ts           # Add tasks, contractors, serviceRecords, taskReminders tables
├── actions/
│   ├── tasks.ts            # createTask, updateTask, deleteTask, completeTask
│   ├── contractors.ts      # createContractor, updateContractor, deleteContractor
│   └── service-records.ts  # createServiceRecord, updateServiceRecord, deleteServiceRecord
└── recurrence.ts           # Helper: buildRruleString(), computeNextDue()

app/(app)/
├── tasks/
│   ├── page.tsx            # Server Component: tasks list (replaces empty-state shell)
│   ├── new/page.tsx        # Task create form page
│   ├── [id]/page.tsx       # Task detail page
│   └── [id]/edit/page.tsx  # Task edit form page
├── contractors/
│   ├── page.tsx            # Contractors list
│   ├── new/page.tsx        # Contractor create form
│   ├── [id]/page.tsx       # Contractor detail + service history
│   └── [id]/edit/page.tsx  # Contractor edit form
└── records/
    ├── page.tsx            # Service records list
    ├── new/page.tsx        # Service record create form
    └── [id]/edit/page.tsx  # Service record edit form

components/
├── tasks/
│   ├── TaskCard.tsx            # Single task card (status stripe, badges, mark-done button)
│   ├── TaskList.tsx            # Groups tasks by section (overdue / today / upcoming)
│   ├── TaskForm.tsx            # Reused by new + edit pages; includes reminder chips
│   ├── CompleteTaskModal.tsx   # "Create service record?" modal after task completion
│   └── ReminderChips.tsx       # Pill chip add/remove UI for reminders
├── contractors/
│   ├── ContractorCard.tsx
│   ├── ContractorForm.tsx
│   └── ContractorServiceHistory.tsx
└── service-records/
    ├── RecordCard.tsx
    └── ServiceRecordForm.tsx   # Shared form used from 4 entry points
```

### Pattern 1: Schema — Four New Tables

```typescript
// Source: verified against drizzle-orm/pg-core column types docs
import { pgTable, uuid, varchar, text, timestamp, date, numeric, integer, boolean } from "drizzle-orm/pg-core";
import { homes } from "./schema";
import { user } from "./auth-schema";

// tasks table
export const tasks = pgTable("tasks", {
  id: uuid("id").defaultRandom().primaryKey(),
  homeId: uuid("home_id").notNull().references(() => homes.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  recurrenceRule: text("recurrence_rule").notNull(),   // rrule string, e.g. "FREQ=MONTHLY;INTERVAL=3"
  nextDue: date("next_due").notNull(),                  // computed, updated on completion
  linkedContractorId: uuid("linked_contractor_id"),     // optional; NOT a FK to avoid circular deps at schema level
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// taskReminders table
export const taskReminders = pgTable("task_reminders", {
  id: uuid("id").defaultRandom().primaryKey(),
  taskId: uuid("task_id").notNull().references(() => tasks.id, { onDelete: "cascade" }),
  offsetDays: integer("offset_days").notNull(),  // 0 = on the day; 3 = 3 days before
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// contractors table
export const contractors = pgTable("contractors", {
  id: uuid("id").defaultRandom().primaryKey(),
  homeId: uuid("home_id").notNull().references(() => homes.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 200 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  email: varchar("email", { length: 254 }),
  tradeCategoryId: uuid("trade_category_id").references(() => tradeCategories.id, { onDelete: "set null" }),
  vehicleNumber: varchar("vehicle_number", { length: 50 }),
  nationalId: varchar("national_id", { length: 100 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// serviceRecords table
export const serviceRecords = pgTable("service_records", {
  id: uuid("id").defaultRandom().primaryKey(),
  homeId: uuid("home_id").notNull().references(() => homes.id, { onDelete: "cascade" }),
  taskId: uuid("task_id").references(() => tasks.id, { onDelete: "set null" }),         // nullable
  contractorId: uuid("contractor_id").references(() => contractors.id, { onDelete: "set null" }), // nullable
  serviceDate: date("service_date").notNull(),
  cost: numeric("cost", { precision: 10, scale: 2 }),   // nullable, mode: 'number' at query time
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
```

**Key design choices:**
- `nextDue` is stored as `date` (not `timestamp`) — we only care about calendar date, not time
- `recurrenceRule` stores ONLY the RRULE part (e.g., `FREQ=MONTHLY;INTERVAL=1`), not the full iCal block with DTSTART — DTSTART is reconstructed from `nextDue` when parsing
- `cost` is `numeric({ precision: 10, scale: 2 })` with no mode — returned as string from Postgres; parse to float in display layer only
- `serviceRecords.taskId` and `serviceRecords.contractorId` both use `onDelete: "set null"` — deleting a task or contractor does not cascade-delete its service history
- `tasks.linkedContractorId` is intentionally NOT declared as a Drizzle `.references()` FK to avoid a circular dependency schema issue; the application enforces the FK constraint via homeId scoping

### Pattern 2: rrule Storage and Next-Due Computation

```typescript
// Source: Context7 /jkbrzt/rrule — verified API
import { RRule, rrulestr } from "rrule";

// lib/recurrence.ts

/**
 * Build an rrule string from form preset + optional interval.
 * Stores only the RRULE component (no DTSTART) — dtstart is reconstructed from nextDue.
 */
export function buildRruleString(preset: "daily" | "weekly" | "monthly" | "yearly" | "custom", customInterval?: number, customUnit?: "day" | "week" | "month" | "year"): string {
  const freqMap = {
    daily: RRule.DAILY,
    weekly: RRule.WEEKLY,
    monthly: RRule.MONTHLY,
    yearly: RRule.YEARLY,
  };

  if (preset !== "custom") {
    const rule = new RRule({ freq: freqMap[preset] });
    // rule.toString() includes DTSTART — extract only the RRULE part
    return rule.toString().split("\n").find(l => l.startsWith("RRULE:"))?.replace("RRULE:", "") ?? `FREQ=${preset.toUpperCase()}`;
  }

  const unitFreqMap = { day: RRule.DAILY, week: RRule.WEEKLY, month: RRule.MONTHLY, year: RRule.YEARLY };
  const rule = new RRule({ freq: unitFreqMap[customUnit ?? "month"], interval: customInterval ?? 1 });
  return rule.toString().split("\n").find(l => l.startsWith("RRULE:"))?.replace("RRULE:", "") ?? `FREQ=MONTHLY;INTERVAL=${customInterval}`;
}

/**
 * Compute the next due date after task completion.
 * Reconstructs a full rrule from the stored string + dtstart = today.
 */
export function computeNextDue(storedRrule: string, completedDate: Date): Date {
  // Parse "FREQ=MONTHLY;INTERVAL=3" style string
  const rule = rrulestr(`RRULE:${storedRrule}`, { dtstart: completedDate });
  const next = rule.after(completedDate, false);  // false = exclude completedDate itself
  return next ?? new Date(completedDate.getTime() + 30 * 24 * 60 * 60 * 1000); // fallback: +30 days
}
```

**Critical gotcha:** `rrulestr()` expects a string beginning with `RRULE:` or full iCal format. If only the RRULE component is stored (without the prefix), wrap it: `rrulestr("RRULE:" + storedValue)`. Always pass `dtstart` — without it, rrule defaults to `new Date()` at parse time, which produces non-deterministic results.

### Pattern 3: Task Status Derivation

```typescript
// Source: Context7 /date-fns/date-fns — verified API
import { isToday, isPast, isFuture, startOfDay, parseISO } from "date-fns";

export type TaskStatus = "overdue" | "due" | "pending";

export function deriveTaskStatus(nextDue: string | Date): TaskStatus {
  // nextDue from DB is a string ("2026-04-10") when using date column
  const date = typeof nextDue === "string" ? parseISO(nextDue) : nextDue;
  const today = startOfDay(new Date());
  const dueDay = startOfDay(date);

  if (isToday(dueDay)) return "due";
  if (isPast(dueDay)) return "overdue";   // strictly before today
  return "pending";
}
```

**Note:** Drizzle's `date` column returns a plain string in ISO format (`"2026-04-10"`) from Postgres by default — use `parseISO()` from date-fns before comparison. Do not use `new Date(string)` directly as it is timezone-sensitive.

### Pattern 4: Server Actions for Mutations

Follow the exact pattern from `lib/actions/homes.ts`:

```typescript
// lib/actions/tasks.ts — representative example
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { tasks, taskReminders } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { buildRruleString, computeNextDue } from "@/lib/recurrence";

const taskSchema = z.object({
  name: z.string().min(1, "Task name is required").max(200),
  description: z.string().max(2000).optional(),
  recurrencePreset: z.enum(["daily", "weekly", "monthly", "yearly", "custom"]),
  customInterval: z.coerce.number().int().min(1).optional(),
  customUnit: z.enum(["day", "week", "month", "year"]).optional(),
  nextDue: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format"),
  linkedContractorId: z.string().uuid().optional().or(z.literal("")),
});

export async function createTask(formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const cookieStore = await cookies();
  const homeId = cookieStore.get("homey_active_home")?.value;
  if (!homeId) redirect("/select-home");

  const parsed = taskSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const rrule = buildRruleString(parsed.data.recurrencePreset, parsed.data.customInterval, parsed.data.customUnit);

  const [created] = await db
    .insert(tasks)
    .values({
      homeId,
      name: parsed.data.name,
      description: parsed.data.description,
      recurrenceRule: rrule,
      nextDue: parsed.data.nextDue,
      linkedContractorId: parsed.data.linkedContractorId || null,
    })
    .returning({ id: tasks.id });

  // Insert default "on the day" reminder
  await db.insert(taskReminders).values({ taskId: created.id, offsetDays: 0 });

  revalidatePath("/tasks");
  redirect("/tasks");
}

export async function completeTask(taskId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const cookieStore = await cookies();
  const homeId = cookieStore.get("homey_active_home")?.value;
  if (!homeId) redirect("/select-home");

  const [task] = await db
    .select()
    .from(tasks)
    .where(and(eq(tasks.id, taskId), eq(tasks.homeId, homeId)));

  if (!task) return { error: "Task not found" };

  const nextDue = computeNextDue(task.recurrenceRule, new Date());

  await db
    .update(tasks)
    .set({ nextDue: nextDue.toISOString().split("T")[0], updatedAt: new Date() })
    .where(eq(tasks.id, taskId));

  revalidatePath("/tasks");
  return { nextDue: nextDue.toISOString().split("T")[0], linkedContractorId: task.linkedContractorId };
}
```

**Key pattern difference from homes.ts:** `completeTask` returns data (nextDue, linkedContractorId) so the client can open the "Create service record?" modal with pre-filled values. It does NOT `redirect()` — the user stays on the task list.

### Pattern 5: Task Completion Modal

The completion flow requires a Client Component that orchestrates two sequential actions:

```typescript
// components/tasks/TaskCard.tsx (simplified)
"use client";

import { useState, useTransition } from "react";
import { completeTask } from "@/lib/actions/tasks";
import { CompleteTaskModal } from "./CompleteTaskModal";

export function TaskCard({ task, contractors }) {
  const [isPending, startTransition] = useTransition();
  const [completionData, setCompletionData] = useState(null);

  function handleMarkDone() {
    startTransition(async () => {
      const result = await completeTask(task.id);
      if (result?.nextDue) {
        // Trigger modal + sage flash animation
        setCompletionData(result);
      }
    });
  }

  return (
    <>
      {/* task card JSX with sage-flash class when completionData is set */}
      <button onClick={handleMarkDone} disabled={isPending}>Mark done</button>
      {completionData && (
        <CompleteTaskModal
          taskId={task.id}
          taskName={task.name}
          nextDue={completionData.nextDue}
          prefilledContractorId={completionData.linkedContractorId}
          contractors={contractors}
          onClose={() => setCompletionData(null)}
        />
      )}
    </>
  );
}
```

### Pattern 6: Drizzle Join for Service Records List

```typescript
// Source: Context7 /drizzle-team/drizzle-orm-docs — leftJoin verified
import { db } from "@/lib/db";
import { serviceRecords, tasks, contractors } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";

async function getServiceRecordsForHome(homeId: string) {
  return db
    .select({
      id: serviceRecords.id,
      serviceDate: serviceRecords.serviceDate,
      cost: serviceRecords.cost,
      notes: serviceRecords.notes,
      taskName: tasks.name,
      contractorName: contractors.name,
    })
    .from(serviceRecords)
    .leftJoin(tasks, eq(serviceRecords.taskId, tasks.id))
    .leftJoin(contractors, eq(serviceRecords.contractorId, contractors.id))
    .where(eq(serviceRecords.homeId, homeId))
    .orderBy(desc(serviceRecords.serviceDate));
}
```

### Pattern 7: Reminder Chips — Client-Managed State

Reminder chips are managed as local React state in the TaskForm component. The form serializes them as multiple `reminder[]` fields (FormData repeating key):

```typescript
// TaskForm.tsx (Client Component)
const [reminders, setReminders] = useState<number[]>([0]); // default: on the day (0 days)

// In form serialization: append each reminder offset
// Server Action reads: formData.getAll("reminder").map(Number)
```

### Anti-Patterns to Avoid

- **Do not call `rrule.all()` without a count or until limit.** A rule without an end date generates an infinite sequence. Always use `rrule.after()` to get the single next occurrence.
- **Do not store the full iCal DTSTART block.** Store only the RRULE component (e.g., `FREQ=MONTHLY;INTERVAL=3`). DTSTART is always reconstructed from `nextDue` + completion date.
- **Do not use `new Date(dateString)` on date-column strings.** Drizzle returns `date` columns as `"2026-04-10"` strings. Use `parseISO()` from date-fns — `new Date("2026-04-10")` is interpreted as UTC midnight and shifts to the previous day in negative UTC offset timezones.
- **Do not redirect() inside completeTask().** The completion action must return data for the modal. Only form mutations that navigate away (create/edit/delete) use redirect().
- **Do not build task status as a stored column.** Status is always derived at read time from `nextDue` vs. today. A stored status column goes stale overnight without a background worker.
- **Do not add a background scheduler for nextDue.** The CLAUDE.md explicitly prohibits this for MVP. `nextDue` is updated only when the user marks a task done.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Recurrence next-occurrence | Custom modular arithmetic for monthly/yearly | `rrule.after()` | Month-end dates (Jan 31 + 1 month = ?), leap years, daylight saving — impossible to get right manually |
| Date status comparison | String comparison of ISO dates | `date-fns` isToday / isPast | Timezone boundary correctness; `parseISO` handles the offset issue |
| Currency formatting | Custom regex or string manipulation on cost | Plain `toFixed(2)` for display | Cost is a simple decimal display; no locale-aware formatting needed in MVP |
| Reminder offset display | Custom "X days before" label builder | Inline template literal | Trivial string; no need for a library |

**Key insight:** The only non-trivial algorithm in this phase is recurrence. Everything else (CRUD, joins, status) follows established patterns already present in the codebase.

---

## Common Pitfalls

### Pitfall 1: rrulestr Prefix Mismatch
**What goes wrong:** Calling `rrulestr("FREQ=MONTHLY;INTERVAL=3")` throws or returns wrong results — the string must start with `RRULE:`.
**Why it happens:** The rrule library's `rrulestr()` parser expects either full iCal format or a `RRULE:` prefixed string.
**How to avoid:** Always wrap stored values: `rrulestr("RRULE:" + storedRrule, { dtstart: completedDate })`.
**Warning signs:** `rrulestr` returning null or the next date being the same as today.

### Pitfall 2: parseISO vs new Date on date Columns
**What goes wrong:** `new Date("2026-04-10")` is interpreted as UTC midnight. In timezones behind UTC (e.g., UTC-5), `isToday(new Date("2026-04-10"))` on April 10 returns false (it's still April 9 in local time).
**Why it happens:** JavaScript's `new Date(isoString)` with a date-only string defaults to UTC, not local time.
**How to avoid:** Use `parseISO("2026-04-10")` from date-fns, which returns a local-time Date.
**Warning signs:** Status shows "overdue" for tasks due today.

### Pitfall 3: completeTask Called Without Active Home Guard
**What goes wrong:** A task belonging to home A is completed when the active cookie has switched to home B — possible if user has multiple homes open in tabs.
**Why it happens:** completeTask only needs the taskId; without homeId scoping, any task can be completed by anyone who knows the ID.
**How to avoid:** Always scope completeTask with `and(eq(tasks.id, taskId), eq(tasks.homeId, homeId))` just like the homes delete pattern.
**Warning signs:** Tasks from other homes appearing in unexpected states.

### Pitfall 4: Cascade Delete Chain for Tasks
**What goes wrong:** Deleting a task also deletes its service records (if CASCADE is used on serviceRecords.taskId), which is not the intended behavior — service records are historical facts.
**Why it happens:** Using `onDelete: "cascade"` on the serviceRecords taskId FK.
**How to avoid:** Use `onDelete: "set null"` on serviceRecords.taskId and serviceRecords.contractorId. Only taskReminders should CASCADE (reminders are not independent records).
**Warning signs:** Service records disappearing when their linked task is deleted.

### Pitfall 5: Zod v4 coerce for Numeric Form Fields
**What goes wrong:** FormData values are always strings. `z.number()` will fail on `"1000"`.
**Why it happens:** HTML forms always send string values.
**How to avoid:** Use `z.coerce.number()` for numeric fields (cost, customInterval, offsetDays). The existing homes.ts pattern uses `z.enum()` for string fields — carry this forward.
**Warning signs:** Validation errors saying "expected number, received string" on cost or interval fields.

### Pitfall 6: Task List Performance with Reminder Joins
**What goes wrong:** The tasks list page loads N+1 queries — one for tasks, then one per task for its reminders.
**Why it happens:** Fetching reminders separately in a loop.
**How to avoid:** Load reminders in one query (`WHERE task_id IN (...)`) and merge in application code, or use Drizzle's `inArray()` helper. For MVP with expected small data volumes, a simple leftJoin on the list query is acceptable.

### Pitfall 7: Reminder Chips Form State Not Serialized
**What goes wrong:** The reminder chips (managed as React state in the form) don't get submitted with the form because they're not real form inputs.
**Why it happens:** State array is not reflected in DOM inputs.
**How to avoid:** Use hidden `<input type="hidden" name="reminder" value={offset} />` for each reminder in the state array, rendered inside the form element. The Server Action reads them via `formData.getAll("reminder")`.

---

## Code Examples

### Building an rrule String from a Preset Dropdown

```typescript
// Source: Context7 /jkbrzt/rrule — RRule constructor options
import { RRule } from "rrule";

// For a "Monthly" preset:
const rule = new RRule({ freq: RRule.MONTHLY, interval: 1 });
const full = rule.toString();
// "DTSTART:20260404T000000Z\nRRULE:FREQ=MONTHLY;INTERVAL=1"
const rrulePart = full.split("RRULE:")[1]; // "FREQ=MONTHLY;INTERVAL=1"
// Store rrulePart in DB

// For "Custom: Every 3 months":
const custom = new RRule({ freq: RRule.MONTHLY, interval: 3 });
// stored: "FREQ=MONTHLY;INTERVAL=3"
```

### Computing Next Due After Completion

```typescript
// Source: Context7 /jkbrzt/rrule — after() method
import { rrulestr } from "rrule";

const stored = "FREQ=MONTHLY;INTERVAL=3";
const completedDate = new Date(); // today

const rule = rrulestr(`RRULE:${stored}`, { dtstart: completedDate });
const next = rule.after(completedDate, false); // first occurrence strictly after completedDate
// next: Date object 3 months from now
const nextDueString = next.toISOString().split("T")[0]; // "2026-07-04" — store this
```

### Deriving Task Status

```typescript
// Source: Context7 /date-fns/date-fns — isToday, isPast
import { isToday, isPast, startOfDay, parseISO } from "date-fns";

function deriveStatus(nextDue: string): "overdue" | "due" | "pending" {
  const d = startOfDay(parseISO(nextDue));
  if (isToday(d)) return "due";
  if (isPast(d)) return "overdue";
  return "pending";
}
```

### Drizzle numeric Column for Cost

```typescript
// Source: Context7 /drizzle-team/drizzle-orm-docs — numeric column type
import { numeric } from "drizzle-orm/pg-core";

cost: numeric("cost", { precision: 10, scale: 2 }),
// Returns string from DB ("1234.56"); parse at display: parseFloat(cost ?? "0")
```

### Populating Trade Dropdown from DB

```typescript
// Server Component — loads trade categories once per page render
const trades = await db
  .select({ id: tradeCategories.id, name: tradeCategories.name })
  .from(tradeCategories)
  .orderBy(tradeCategories.name);

// Pass as prop to ContractorForm Client Component
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Storing task status as a DB column | Derive status at read time from `nextDue` | This project's design (from CLAUDE.md) | No background job needed; status always accurate |
| moment.js for date ops | date-fns 4.x | date-fns v4 GA (2024) | ESM-native, no mutable API, smaller bundle |
| Prisma for ORM | Drizzle ORM | This project's stack decision | No binary, simpler Docker builds |
| NextAuth | Better Auth | Sept 2025 (Auth.js team merged) | Already in use from Phase 1 |

---

## Open Questions

1. **rrule DTSTART timezone in stored strings**
   - What we know: rrule's `toString()` always includes a UTC DTSTART when one is provided. Stripping DTSTART and reconstructing from `nextDue` avoids timezone drift.
   - What's unclear: Whether UTC midnight DTSTART causes off-by-one on monthly recurrences in non-UTC timezones.
   - Recommendation: Store only the RRULE component (no DTSTART). Always pass `dtstart: startOfDay(completedDate)` when calling `rrulestr()`. This eliminates timezone-in-stored-string issues entirely.

2. **tasks.linkedContractorId as soft FK**
   - What we know: The schema notes in CONTEXT.md say new tables extend `lib/db/schema.ts`. A circular FK between tasks and contractors is legal in Postgres but requires careful ordering in schema file.
   - What's unclear: Whether Drizzle's schema-first migration handles forward references in the same file.
   - Recommendation: Use a plain `uuid("linked_contractor_id")` column without a Drizzle `.references()` call. Add the FK constraint as a SQL migration if needed — the application enforces it via homeId scoping, which is sufficient for a single-user app.

3. **Reminder offsetDays representation for "weeks before"**
   - What we know: D-07 says the picker is "[N] [days/weeks] before due date". Weeks need to be stored as days (e.g., "1 week before" = 7).
   - What's unclear: Whether the UI needs to display "1 week" vs "7 days" accurately on load.
   - Recommendation: Store as `offsetDays` (integer). At display time, convert: if divisible by 7 and >= 7, display as "N weeks before"; otherwise "N days before". "On the day" = 0.

---

## Environment Availability

Step 2.6: SKIPPED — Phase 3 is purely code and schema changes. All runtime dependencies (PostgreSQL, Node.js, drizzle-kit) were verified operational in Phases 1 and 2. No new external services introduced.

---

## Sources

### Primary (HIGH confidence)
- Context7 `/jkbrzt/rrule` — RRule constructor options, `after()` method, `rrulestr()` parsing, `toString()` format
- Context7 `/drizzle-team/drizzle-orm-docs` — `numeric()` column type with precision/scale, foreign key `onDelete` options, `leftJoin` with column selection
- Context7 `/date-fns/date-fns` — `isToday`, `isPast`, `startOfDay`, `parseISO`, `addDays`
- Context7 `/colinhacks/zod` — `safeParse`, `flatten()`, `z.coerce.number()`, optional fields
- `lib/db/schema.ts` — Current schema (homes, tradeCategories) read directly — establishes uuid PK convention, text userId FK pattern
- `lib/actions/homes.ts` — Server Actions pattern read directly — auth guard, cookie scoping, Zod validation, revalidatePath, redirect

### Secondary (MEDIUM confidence)
- `package.json` — Verified all Phase 3 libraries already installed: rrule@2.8.1, date-fns@4.1.0, zod@4.3.6, drizzle-orm@0.45.2
- `app/(app)/layout.tsx` — Active home resolution pattern confirmed (cookie → lastUsedAt → first)

### Tertiary (LOW confidence)
- rrule DTSTART timezone behavior in non-UTC environments — not directly tested; recommendation based on library docs and stated design intent in CLAUDE.md

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all packages already installed and version-verified via `npm list`
- Architecture: HIGH — directly modeled on working Phase 2 patterns in the codebase
- rrule API: HIGH — verified via Context7 from official jkbrzt/rrule README
- Drizzle schema patterns: HIGH — verified via Context7 from official drizzle-orm-docs
- date-fns patterns: HIGH — verified via Context7
- Zod v4 coerce / flatten: HIGH — verified via Context7 (both v3 `.flatten()` and v4 `z.flattenError()` work; existing pattern from homes.ts is safe)
- Pitfalls: MEDIUM — derived from library docs + timezone reasoning; not all edge cases empirically tested

**Research date:** 2026-04-04
**Valid until:** 2026-05-04 (stable libraries; 30-day window)
