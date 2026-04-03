# Requirements: Homey

**Defined:** 2026-04-03
**Core Value:** Overdue and upcoming maintenance tasks are always visible at a glance, so nothing about your home falls through the cracks.

## v1 Requirements

### Authentication

- [x] **AUTH-01**: User can sign up with email and password (no name fields, no terms checkbox)
- [x] **AUTH-02**: User can log in and stay logged in across browser refresh (JWT session)
- [x] **AUTH-03**: User can log out from any page

### Home Management

- [x] **HOME-01**: User can create a home with name, address, and type (house/apartment/condo/other)
- [x] **HOME-02**: New user is taken to "Create your first home" immediately after signup
- [x] **HOME-03**: User can have multiple homes
- [x] **HOME-04**: User can switch between homes via a dedicated home selector page (not a dropdown)
- [x] **HOME-05**: User can edit home details (name, address, type)
- [x] **HOME-06**: User can delete a home with confirmation dialog (cascading delete of all associated data)

### Maintenance Tasks

- [x] **TASK-01**: User can create a maintenance task (name, description, frequency, due date, linked contractor)
- [x] **TASK-02**: Task supports recurrence frequencies: daily, weekly, monthly, yearly, custom interval
- [x] **TASK-03**: Task status is auto-calculated: pending, due, overdue (based on due date)
- [x] **TASK-04**: User can mark a task as done — task resets to next occurrence based on frequency
- [ ] **TASK-05**: When marking a task done, user can optionally create a service record (contractor, cost, date, notes)
- [x] **TASK-06**: User can edit a maintenance task
- [x] **TASK-07**: User can delete a maintenance task
- [x] **TASK-08**: User can configure multiple reminders per task (e.g., "3 days before", "on the day")
- [x] **TASK-09**: Tasks are scoped to the currently selected home

### Contractors

- [x] **CONT-01**: User can add a contractor to a home (name, phone, email, trade, vehicle number, national ID/passport, notes)
- [x] **CONT-02**: Contractors are scoped per home (same contractor at different homes = separate entries)
- [x] **CONT-03**: Contractor trade is selected from a predefined list seeded in the database
- [x] **CONT-04**: User can edit a contractor's details
- [x] **CONT-05**: User can delete a contractor
- [x] **CONT-06**: User can view a contractor's linked service records

### Service Records

- [x] **SRVC-01**: User can create a service record linked to a task and/or contractor
- [x] **SRVC-02**: User can create an ad hoc service record (standalone, not linked to a task)
- [x] **SRVC-03**: Service record has: linked contractor (optional), linked task (optional), cost, date, notes
- [x] **SRVC-04**: User can view all service records for the current home
- [x] **SRVC-05**: User can edit a service record
- [x] **SRVC-06**: User can delete a service record

### Dashboard

- [ ] **DASH-01**: Dashboard shows overdue tasks and tasks due today front and center
- [ ] **DASH-02**: Dashboard shows upcoming tasks as secondary content
- [ ] **DASH-03**: Dashboard auto-refreshes every 30 seconds via polling
- [ ] **DASH-04**: Dashboard is designed for always-on display (iPad-style cockpit, card-based, glanceable)
- [ ] **DASH-05**: Dashboard is the main screen when a home is selected

### Notifications

- [ ] **NOTF-01**: In-app notifications surface for task reminders (based on configured reminder offsets)
- [ ] **NOTF-02**: Notifications are checked on page load and dashboard refresh (no background worker)
- [ ] **NOTF-03**: User can dismiss notifications

### Settings

- [ ] **SETT-01**: User can update their email and password
- [ ] **SETT-02**: User can manage homes from settings (edit/delete)

### UI & Design

- [x] **UI-01**: All pages match the design system from HTML reference mockups (.references/)
- [x] **UI-02**: Design uses the Homey palette: cream, sage, terracotta, charcoal, warm gray
- [x] **UI-03**: Typography: DM Serif Display for headings, Plus Jakarta Sans for body
- [x] **UI-04**: App shell has 260px sidebar navigation with current home context
- [x] **UI-05**: Authenticated pages use sidebar layout; auth pages use centered card layout
- [x] **UI-06**: Simple list views for tasks, contractors, and service records (no filtering/sorting)

### Infrastructure

- [x] **INFR-01**: App deploys via Docker Compose (Next.js + PostgreSQL)
- [x] **INFR-02**: Database migrations run on startup via drizzle-kit migrate (not push)
- [x] **INFR-03**: Auth uses Better Auth with JWT session strategy and Drizzle adapter
- [x] **INFR-04**: Trade categories are seeded in the database on first run

## v2 Requirements

### Analytics

- **ANLYT-01**: User can view task completion history
- **ANLYT-02**: User can see maintenance cost trends over time

### Smart Features

- **SMART-01**: Season-based maintenance suggestions
- **SMART-02**: Suggested maintenance intervals based on home type

### Collaboration

- **COLLAB-01**: Shared household access
- **COLLAB-02**: Task assignment to household members

### Enhanced Organization

- **ORG-01**: Rooms / areas concept for organizing tasks
- **ORG-02**: Task categories and tags
- **ORG-03**: Filtering and sorting on list pages
- **ORG-04**: Cleaning schedule templates

### Extended Features

- **EXT-01**: Bills and tax reminders
- **EXT-02**: Home inventory and organization
- **EXT-03**: Data export (CSV)

### Enhanced Auth

- **EAUTH-01**: Social login (Google, Apple)
- **EAUTH-02**: Email / push notifications
- **EAUTH-03**: Password reset via email

## Out of Scope

| Feature | Reason |
|---------|--------|
| Smart home / IoT integration | Different product category entirely — Homey is a knowledge base, not a controller |
| AI maintenance suggestions | Marketing trap per research — expensive API dependencies, unreliable advice |
| Marketplace for contractors | Platform business model, wrong for self-hosted single-user |
| Real-time chat | No collaboration in MVP |
| Video/image attachments | Storage complexity, defer to v2+ |
| Mobile native app | Web-first, responsive design sufficient for MVP |
| Landing/marketing page | Self-hosted, no public marketing needed |
| Email verification | Not needed for self-hosted single-user |
| Appliance/manual tracking | Category graveyard (Centriq shut down Jan 2025) — avoid |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| AUTH-01 | Phase 1 | Complete |
| AUTH-02 | Phase 1 | Complete |
| AUTH-03 | Phase 1 | Complete |
| HOME-01 | Phase 2 | Complete |
| HOME-02 | Phase 2 | Complete |
| HOME-03 | Phase 2 | Complete |
| HOME-04 | Phase 2 | Complete |
| HOME-05 | Phase 2 | Complete |
| HOME-06 | Phase 2 | Complete |
| TASK-01 | Phase 3 | Complete |
| TASK-02 | Phase 3 | Complete |
| TASK-03 | Phase 3 | Complete |
| TASK-04 | Phase 3 | Complete |
| TASK-05 | Phase 3 | Pending |
| TASK-06 | Phase 3 | Complete |
| TASK-07 | Phase 3 | Complete |
| TASK-08 | Phase 3 | Complete |
| TASK-09 | Phase 3 | Complete |
| CONT-01 | Phase 3 | Complete |
| CONT-02 | Phase 3 | Complete |
| CONT-03 | Phase 3 | Complete |
| CONT-04 | Phase 3 | Complete |
| CONT-05 | Phase 3 | Complete |
| CONT-06 | Phase 3 | Complete |
| SRVC-01 | Phase 3 | Complete |
| SRVC-02 | Phase 3 | Complete |
| SRVC-03 | Phase 3 | Complete |
| SRVC-04 | Phase 3 | Complete |
| SRVC-05 | Phase 3 | Complete |
| SRVC-06 | Phase 3 | Complete |
| DASH-01 | Phase 4 | Pending |
| DASH-02 | Phase 4 | Pending |
| DASH-03 | Phase 4 | Pending |
| DASH-04 | Phase 4 | Pending |
| DASH-05 | Phase 4 | Pending |
| NOTF-01 | Phase 4 | Pending |
| NOTF-02 | Phase 4 | Pending |
| NOTF-03 | Phase 4 | Pending |
| SETT-01 | Phase 4 | Pending |
| SETT-02 | Phase 4 | Pending |
| UI-01 | Phase 2 | Complete |
| UI-02 | Phase 1 | Complete |
| UI-03 | Phase 1 | Complete |
| UI-04 | Phase 2 | Complete |
| UI-05 | Phase 1 | Complete |
| UI-06 | Phase 2 | Complete |
| INFR-01 | Phase 1 | Complete |
| INFR-02 | Phase 1 | Complete |
| INFR-03 | Phase 1 | Complete |
| INFR-04 | Phase 1 | Complete |

**Coverage:**
- v1 requirements: 50 total
- Mapped to phases: 50
- Unmapped: 0

---
*Requirements defined: 2026-04-03*
*Last updated: 2026-04-03 after roadmap creation — all 50 requirements mapped to 4 phases*
