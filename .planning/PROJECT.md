# Homey

## What This Is

Homey is a home management web app that helps homeowners track maintenance tasks, manage contractor contacts, and log service history — all scoped per home. It replaces scattered sticky notes, spreadsheets, and mental checklists with one calm, organized tool. The MVP ships two core features (maintenance tracking + contractor/service history) wrapped in a cockpit-style dashboard, self-hosted via Docker Compose.

## Core Value

Overdue and upcoming maintenance tasks are always visible at a glance, so nothing about your home falls through the cracks.

## Requirements

### Validated

- [x] User can sign up with email + password (simplified — no name fields, no terms checkbox) — Validated in Phase 1: Foundation
- [x] User can log in and stay logged in across sessions — Validated in Phase 1: Foundation
- [x] User can log out from any page — Validated in Phase 1: Foundation
- [x] User can create multiple homes (name, address, type: house/apartment/condo/other) — Validated in Phase 2: Home Management
- [x] User is taken to "Create your first home" immediately after signup — Validated in Phase 2: Home Management
- [x] User can switch between homes via a dedicated home selector page — Validated in Phase 2: Home Management
- [x] User can delete a home with confirmation (cascading delete of all associated data) — Validated in Phase 2: Home Management
- [x] User can manage profile and home settings from a settings page — Validated in Phase 2: Home Management

### Active
- [ ] Dashboard shows overdue tasks and tasks due today front and center, upcoming tasks secondary
- [ ] Dashboard auto-refreshes every 30 seconds (polling)
- [ ] Dashboard is designed for always-on display (iPad-style cockpit)
- [ ] User can create maintenance tasks (name, description, frequency, due date, linked contractor)
- [ ] Tasks support configurable recurrence (daily/weekly/monthly/yearly/custom interval)
- [ ] Tasks have status: pending, due, overdue (auto-calculated from due date)
- [ ] User can mark a task as done — optionally creates a service record and resets to next occurrence
- [ ] User can configure multiple reminders per task (e.g., "3 days before", "on the day")
- [ ] In-app notifications for task reminders (no email, no push)
- [ ] User can add contractors scoped to a home (name, phone, email, trade, vehicle number, national ID/passport, notes)
- [ ] Contractor trades come from a predefined seeded list (plumber, electrician, HVAC, etc.)
- [ ] User can create service records — linked to task and/or contractor, or ad hoc standalone
- [ ] Service records have: contractor, task, cost, date, notes
- [ ] User can view all service records for a home, and from contractor detail context
- [ ] Simple list views for tasks, contractors, and service records (no filtering/sorting in MVP)

### Out of Scope

- Task completion history / analytics — defer to v2, not needed for core value
- Smart scheduling (season-based, suggested intervals) — complexity not justified for MVP
- Shared households / task assignment — single-user MVP
- Rooms / areas concept — unnecessary abstraction for MVP
- Cleaning schedules — overlap with maintenance tasks, defer
- Bills & tax reminders — different domain, defer
- Home inventory & organization — separate feature set, defer
- Social login (Google, Apple) — email/password sufficient for MVP
- Email / push notifications — in-app only for MVP
- Data export (CSV) — defer
- Task categories / tags — defer
- Filtering and sorting on list pages — defer to v2
- Email verification — not needed for self-hosted single-user
- Landing/marketing page — self-hosted, no public marketing needed
- Password reset — can be handled via DB for self-hosted MVP

## Context

- **Phase 2 complete**: Home management shipped — homes schema, CRUD Server Actions, pre-app pages (create-home, select-home), 260px sidebar app shell, dashboard, empty-state pages, settings with manage homes (edit + type-to-confirm delete), sign-out button
- **Phase 1 complete**: Infrastructure, auth, and design system shipped — Next.js 16, Docker Compose, Drizzle migrations, Better Auth (email+password), Tailwind v4 design system with Homey tokens
- **Tech stack decided**: Next.js (App Router), PostgreSQL, Drizzle ORM, Better Auth (email + password), plain Tailwind CSS, Docker Compose for deployment
- **Design system fully mocked**: 11 HTML reference pages in `.references/` define the exact visual language — cream (#FBF8F3) / sage (#7C9A82) / terracotta (#C67B5C) / charcoal (#2D3436) palette, DM Serif Display for headings, Plus Jakarta Sans for body, grain overlay, floating blurred background shapes, 24px radius cards, 260px sidebar navigation
- **UI patterns**: Cards with sage-to-terracotta gradient top border, pill buttons (charcoal bg, hover to sage-deep), custom checkboxes/radios, staggered fadeSlideUp animations
- **Self-hosted**: Docker Compose target, no cloud dependencies, no external auth providers
- **Single-user model**: No multi-tenancy concerns, but data is still scoped per-user in the schema for future extensibility
- **Contractor fields** include vehicle number and national ID/passport — this is for managed property environments where visitor records matter

## Constraints

- **Tech stack**: Next.js App Router + PostgreSQL + Drizzle + NextAuth + Tailwind — already decided, non-negotiable
- **Deployment**: Docker Compose self-hosted — no Vercel, no cloud services
- **Auth**: Email + password only, no email verification, no OAuth
- **Design**: Must match the visual language from HTML reference mockups in `.references/`
- **Notifications**: In-app only — no email infrastructure, no push notification services
- **Scope**: Two features only (maintenance + contractors/service records) — resist feature creep

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Simplified signup (email + password only) | Faster onboarding, no name fields or terms checkbox needed for self-hosted MVP | Validated (Phase 1) |
| Home selector is a dedicated page, not a dropdown | Full context switch when changing homes, cleaner mental model | Validated (Phase 2) |
| Contractors scoped per home, not global | Same contractor at different homes = separate entries, simpler data model | -- Pending |
| No completion history in MVP | Tasks reset on completion, history tracking deferred to v2 | -- Pending |
| Predefined trade list seeded in DB | Avoids free-text chaos, extensible via DB without code changes | Validated (Phase 1) |
| Docker Compose deployment | Self-hosted requirement, no cloud vendor lock-in | Validated (Phase 1) |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd:transition`):
1. Requirements invalidated? -> Move to Out of Scope with reason
2. Requirements validated? -> Move to Validated with phase reference
3. New requirements emerged? -> Add to Active
4. Decisions to log? -> Add to Key Decisions
5. "What This Is" still accurate? -> Update if drifted

**After each milestone** (via `/gsd:complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-04-03 after Phase 2 completion*
