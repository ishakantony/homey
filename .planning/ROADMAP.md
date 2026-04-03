# Roadmap: Homey

## Overview

Homey ships in four phases. The foundation phase locks in the infrastructure and auth patterns that would be costly to change later — Docker Compose, Better Auth JWT strategy, Drizzle migrations, and the design system tokens. Home management follows as the prerequisite for all domain data. The core domain phase delivers both product features (maintenance tasks and contractor/service history) in one broad phase, since they share data relationships and together form the complete product value. The final phase completes the cockpit experience with the dashboard, in-app notifications, and settings.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Foundation** - Infrastructure, auth, and design system — the platform everything else runs on (completed 2026-04-03)
- [ ] **Phase 2: Home Management** - Authenticated app shell and full home CRUD with home selector
- [ ] **Phase 3: Core Domain** - Maintenance tasks, contractors, and service records — the two core product features
- [ ] **Phase 4: Dashboard, Notifications, and Settings** - Cockpit dashboard, in-app task reminders, and user/home settings

## Phase Details

### Phase 1: Foundation
**Goal**: A running, deployable app with working authentication and the full design system applied to auth pages
**Depends on**: Nothing (first phase)
**Requirements**: INFR-01, INFR-02, INFR-03, INFR-04, AUTH-01, AUTH-02, AUTH-03, UI-02, UI-03, UI-05
**Success Criteria** (what must be TRUE):
  1. `docker compose up` starts the app and database cleanly on a fresh machine with no manual DB setup
  2. User can sign up with email and password, log in, and stay logged in across browser refresh
  3. User can log out from any page and is redirected to the login screen
  4. Auth pages (login, signup) use the centered card layout with the correct Homey color palette and typography
  5. Database migrations run automatically on startup; `drizzle-kit push` is never used in any startup script
**Plans**: 3 plans
Plans:
- [x] 01-01-PLAN.md — Project init, Docker Compose, Drizzle infrastructure, design system tokens
- [x] 01-02-PLAN.md — Better Auth configuration, schema generation, route handler, middleware
- [x] 01-03-PLAN.md — Auth page UI (login, signup, welcome page) with Homey visual language
**UI hint**: yes

### Phase 2: Home Management
**Goal**: Authenticated users can create, switch between, edit, and delete homes within the full app shell
**Depends on**: Phase 1
**Requirements**: HOME-01, HOME-02, HOME-03, HOME-04, HOME-05, HOME-06, UI-01, UI-04, UI-06
**Success Criteria** (what must be TRUE):
  1. New user is immediately taken to "Create your first home" after signup with no additional steps
  2. User can create multiple homes with name, address, and type and switch between them via a dedicated selector page
  3. User can edit home details and delete a home — deletion shows a confirmation dialog and removes all associated data
  4. All authenticated pages render inside the 260px sidebar layout with the current home name visible in context
  5. List views (tasks, contractors, service records) exist as empty-state shells inside the sidebar layout
**Plans**: 3 plans
Plans:
- [x] 02-01-PLAN.md — Homes schema, Server Actions, proxy expansion, BackgroundOrbs extraction
- [x] 02-02-PLAN.md — Pre-app pages (create-home, select-home) and app shell sidebar layout
- [ ] 02-03-PLAN.md — Dashboard update, empty-state shells, settings with manage homes
**UI hint**: yes

### Phase 3: Core Domain
**Goal**: Users can fully manage maintenance tasks with recurrence, manage contractors with identity fields, and log service records — completing the full product value loop
**Depends on**: Phase 2
**Requirements**: TASK-01, TASK-02, TASK-03, TASK-04, TASK-05, TASK-06, TASK-07, TASK-08, TASK-09, CONT-01, CONT-02, CONT-03, CONT-04, CONT-05, CONT-06, SRVC-01, SRVC-02, SRVC-03, SRVC-04, SRVC-05, SRVC-06
**Success Criteria** (what must be TRUE):
  1. User can create, edit, and delete maintenance tasks with recurrence (daily/weekly/monthly/yearly/custom); task status (pending/due/overdue) updates automatically based on due date
  2. Marking a task done resets it to its next occurrence based on configured frequency; user is optionally prompted to create a pre-filled service record at that moment
  3. User can configure multiple reminders per task (e.g., "3 days before" and "on the day")
  4. User can add, edit, and delete contractors per home — contractor fields include vehicle number and national ID/passport alongside standard contact info; trade is selected from a seeded predefined list
  5. User can create, edit, and delete service records — standalone or linked to a task and/or contractor — and view all service records for a home and from within a contractor's detail page
**Plans**: 9 plans
Plans:
- [x] 03-01-PLAN.md — Domain schema, Server Actions, and task completion logic with rrule
- [x] 03-02-PLAN.md — Task, contractor, and service record forms with custom components
- [x] 03-03-PLAN.md — Tasks page with sections and task detail page
- [x] 03-04-PLAN.md — Contractors page and detail view, service records page and detail view
- [ ] 03-05-PLAN.md — Wire home context to all pages and form dropdowns
- [ ] 03-06-PLAN.md — Replace modal placeholders with actual form components
- [ ] 03-07-PLAN.md — Wire edit/delete actions for tasks and contractors
- [ ] 03-08-PLAN.md — Implement TASK-05 service record creation flow
- [ ] 03-09-PLAN.md — Wire edit/delete actions for service records
**UI hint**: yes

### Phase 4: Dashboard, Notifications, and Settings
**Goal**: The cockpit dashboard is the main screen, in-app reminders surface on time, and users can manage their profile and home settings
**Depends on**: Phase 3
**Requirements**: DASH-01, DASH-02, DASH-03, DASH-04, DASH-05, NOTF-01, NOTF-02, NOTF-03, SETT-01, SETT-02
**Success Criteria** (what must be TRUE):
  1. Dashboard is the first screen after home selection and shows overdue and due-today tasks prominently, with upcoming tasks below
  2. Dashboard auto-refreshes every 30 seconds without any user interaction — the page visibly updates when task data changes
  3. In-app notification alerts appear when a task reminder offset fires (e.g., "3 days before due"); user can dismiss each notification
  4. User can update their email and password from a settings page
  5. User can manage all their homes (edit/delete) from the settings page without navigating away
**Plans**: TBD
**UI hint**: yes

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation | 3/3 | Complete   | 2026-04-03 |
| 2. Home Management | 2/3 | In Progress|  |
| 3. Core Domain | 4/9 | In Progress|  |
| 4. Dashboard, Notifications, and Settings | 0/? | Not started | - |
