# Feature Research

**Domain:** Home Management — Maintenance Tracking + Contractor/Service History
**Researched:** 2026-04-03
**Confidence:** MEDIUM (competitor websites + app store listings; no direct user interviews)

---

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Maintenance task list | Core reason people open the app | LOW | Competitors (HomeZada, Homer, HomeLedger) all lead with this |
| Task due date + status | Without status, users can't tell what needs attention | LOW | Status must auto-calculate (overdue, due, upcoming) — manual status is annoying |
| Recurring task schedules | Most maintenance is periodic (HVAC filters, gutter cleaning, etc.) | MEDIUM | Daily/weekly/monthly/yearly are minimum; custom interval is a differentiator |
| Reminder notifications | Tasks silently going overdue defeats the purpose | MEDIUM | In-app is minimum; email/push are enhancements |
| Service/repair history log | "Who fixed it last time and when?" — homeowners ask this constantly | LOW | Key data: date, contractor, cost, notes |
| Contractor contact storage | Phone/email for the plumber you trust is the most-reached-for info | LOW | Name, trade, phone, email covers 90% of use |
| Multi-home support | Vacation homes, rental properties, aging parents' homes are common | LOW | Single account, home-scoped data |
| Dashboard / overview | Users need a glanceable status view, not just buried list pages | MEDIUM | Must surface overdue + upcoming immediately |
| Mobile-friendly or responsive | Used on the go during contractor visits, at hardware stores | LOW | Responsive web covers this without a native app |
| Persistent login | Re-logging in constantly is a friction that causes abandonment | LOW | Session token, standard auth |

### Differentiators (Competitive Advantage)

Features that set the product apart. Not required, but valued.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Always-on cockpit dashboard | iPad-mounted wall display for properties in managed environments; no competitor targets this use case | MEDIUM | Auto-refresh polling (30s), overdue tasks front-and-center; genuinely novel UX for this domain |
| Contractor identity fields (vehicle, national ID/passport) | Managed property environments require visitor logs for security/compliance; no consumer app tracks this | LOW | Adds vehicle number + national ID/passport to contractor profile; maps directly to real managed-property workflows |
| Task completion creates service record | Closes the loop between "task done" and "history logged"; competitors keep these disconnected | LOW | Optional on completion — creates record pre-filled with task + linked contractor |
| Multiple reminders per task | Single reminder is crude — "3 days before" AND "on the day" is how people actually work | LOW | Most apps offer one reminder; multiple reminders at configurable offsets is rare |
| Per-home contractor scoping | Same trade, different contractor at each property — most apps share contacts globally and cause confusion | LOW | Intentional scoping; simpler mental model for multi-home users |
| Self-hosted / no cloud dependency | Privacy-conscious homeowners and IT-adjacent users specifically seek this; all major competitors are cloud-only | MEDIUM | Docker Compose deployment; no Vercel, no SaaS lock-in |
| Calm, focused UI (no feature bloat) | HomeZada, Homer, etc. are cluttered with inventory, finances, AI, floor plans — users who just want task+history have no clean option | LOW | Scoped to two features; visual calm is itself a differentiator |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| AI-powered maintenance suggestions | "Smart scheduling" sounds impressive; competitors like HomeZada and HomeLedger market it | Requires training data, external API, ongoing cost, and hallucinations give wrong advice (e.g., wrong HVAC interval for climate zone); complexity massively outweighs value at MVP | Static predefined task templates seeded in DB; user sets their own schedule |
| Contractor marketplace / booking | Users want vetted professionals; HomeAdvisor, TaskRabbit, Househappy all offer this | Requires building a supply-side network; turns a management tool into a two-sided marketplace — completely different product and business | Link field on contractor for external profile URL; user brings their own contractors |
| Home inventory (appliances, serial numbers, manuals) | Centriq was built on this; it's the most-requested "next feature" | Centriq shut down Jan 2025 despite being the category leader — appliance DB maintenance is expensive, and OCR-based nameplate scanning is unreliable | Optional notes field on service records covers the core need (recording model number) without building an inventory system |
| Financial tracking / home equity | HomeZada prominently features this | Different domain from maintenance; requires integrating with financial data sources or heavy manual entry; scope creep that dilutes the core value prop | Cost field on service records handles the actual need (what did this repair cost?) |
| Email/push notifications | Users ask for notifications outside the app | Email requires SMTP infrastructure, deliverability concerns, unsubscribe compliance; push requires a native app or service worker registration | In-app notification center; dashboard auto-refresh keeps it visible without external delivery |
| Social/shared households | "My spouse needs access too" | Multi-tenancy significantly complicates auth, data ownership, conflict resolution, and permissions; single-user is correct for MVP | Single user; share the device or share the login for household use |
| Task categories/tags/filtering | Power users want to slice the list | Heavy UI complexity for marginal value; most users have under 30 tasks; categories fragment the dashboard view | Simple ordered list (overdue first) covers 95% of use cases; defer filtering to v2 when users have enough tasks to need it |
| Document/photo attachments on records | "I want to attach the invoice photo" | Significant storage, file handling, and deployment complexity (S3 or local volume management); Docker volume backups become critical path | Notes field covers the reference; user can keep files in their own folder system |

---

## Feature Dependencies

```
Auth (login/session)
    └──requires──> All other features

Home (create/manage)
    └──requires──> Auth
    └──enables──> Tasks, Contractors, Service Records

Task
    └──requires──> Home
    └──optional──> Contractor (linked contact)
    └──triggers──> Reminders (scheduled by recurrence)
    └──on-complete──> Service Record (optional creation)

Reminder
    └──requires──> Task
    └──requires──> Notification system (in-app)

Contractor
    └──requires──> Home (scoped per home)

Service Record
    └──requires──> Home
    └──optional──> Task (linked or standalone)
    └──optional──> Contractor (linked)

Dashboard
    └──requires──> Tasks (status auto-calculation)
    └──enhances──> Reminders (surfaces pending alerts)

Notification Center
    └──requires──> Reminder engine
    └──enhances──> Dashboard
```

### Dependency Notes

- **Auth requires nothing:** Must be Phase 1; everything else is gated on it.
- **Home requires Auth:** Must follow auth; drives all scoping decisions.
- **Tasks require Home:** Cannot exist without a home context; Phase 2 or later.
- **Reminders require Tasks:** The reminder engine is meaningless without tasks to remind about; ship after task CRUD is stable.
- **Service Record creation on task completion:** This is a UX flow (mark-done dialog), not a separate feature; ships with task completion in the same phase.
- **Dashboard requires Tasks:** Status calculation (overdue/due/upcoming) is the core dashboard logic; dashboard is only useful after tasks exist.
- **Contractor is independent of Tasks:** Can be built in parallel with tasks; linking is optional in both directions.

---

## MVP Definition

### Launch With (v1)

Minimum viable product — what's needed to validate the concept.

- [x] Auth (signup, login, logout, persistent session) — gate to everything
- [x] Home creation and switching — required scoping layer
- [x] Task CRUD with recurrence + status auto-calculation — primary value
- [x] Multiple reminders per task with in-app notification delivery — tasks without reminders are spreadsheets
- [x] Mark task done — optionally creates service record, resets recurrence — closes the loop
- [x] Contractor CRUD (with identity fields: vehicle, national ID/passport) — the managed-property differentiator
- [x] Service record CRUD (linked or standalone) — history is half the value prop
- [x] Cockpit dashboard (overdue + due front-and-center, auto-refresh) — the glanceable overview that ties it together

### Add After Validation (v1.x)

Features to add once core is working.

- [ ] Task completion history / log — add when users ask "what did I do last year?" (currently out of scope per PROJECT.md)
- [ ] Filtering and sorting on list pages — add when any user has enough tasks that the plain list becomes unwieldy
- [ ] Data export (CSV) — add when users ask for backup/portability

### Future Consideration (v2+)

Features to defer until product-market fit is established.

- [ ] Task templates / library — predefined seasonal checklists (spring startup, winterization); only useful after users have confirmed they want to add tasks faster
- [ ] Shared households / multi-user — add when single-user constraint becomes a blocker for households
- [ ] Email notifications — add if users are missing reminders due to not having the app open
- [ ] Rooms / areas concept — only justified if users express frustration at flat task lists
- [ ] Analytics / cost reports — "how much did I spend on this home in 2024?" becomes relevant after 12+ months of data

---

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Task CRUD + recurrence | HIGH | MEDIUM | P1 |
| Task status auto-calculation (overdue/due/upcoming) | HIGH | LOW | P1 |
| Cockpit dashboard | HIGH | MEDIUM | P1 |
| Auth + home scoping | HIGH | MEDIUM | P1 |
| Mark done → create service record | HIGH | LOW | P1 |
| Contractor CRUD with identity fields | HIGH | LOW | P1 |
| Service record CRUD | HIGH | LOW | P1 |
| Multiple reminders per task | MEDIUM | MEDIUM | P1 |
| In-app notification center | MEDIUM | MEDIUM | P1 |
| Multi-home support + switching | MEDIUM | LOW | P1 |
| Task completion history / log | MEDIUM | MEDIUM | P2 |
| Filtering / sorting on list pages | MEDIUM | LOW | P2 |
| Data export | LOW | LOW | P2 |
| Task templates / library | MEDIUM | MEDIUM | P3 |
| Email notifications | LOW | HIGH | P3 |
| AI maintenance suggestions | LOW | HIGH | P3 — likely never |
| Home inventory (appliances, manuals) | LOW | HIGH | P3 — out of scope |
| Financial tracking / home equity | LOW | HIGH | P3 — out of scope |

**Priority key:**
- P1: Must have for launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

---

## Competitor Feature Analysis

| Feature | HomeZada | Homer | Centriq (shut down) | Our Approach |
|---------|----------|-------|----------------------|--------------|
| Maintenance task tracking | Yes — full schedules + reminders + history | Yes — tailored task lists + automated reminders | Yes — per-appliance reminders | Yes — task CRUD + recurrence + auto-status |
| Service / repair history | Yes — logs cost, contractor, date, photos | Yes — home timeline | Yes — per-appliance service log | Yes — service records linked to task + contractor |
| Contractor management | Partial — contractor attached to maintenance record, no dedicated contact list | No | No | Yes — dedicated contractor profiles with identity fields |
| Multi-home support | Yes | No (single home) | No | Yes — home selector page |
| Dashboard / overview | Yes — home summary | Minimal | No | Yes — cockpit design, overdue-first, auto-refresh |
| Self-hosted | No (cloud-only SaaS) | No (cloud-only) | No (was cloud-only) | Yes — Docker Compose |
| AI features | Yes — predictive maintenance, design visualization | Yes — Homer Bot (OpenAI) | No | No — deliberately excluded |
| Home inventory / appliances | Yes — photo capture, insurance coverage | Yes — item catalog | Yes — core feature | No — out of scope |
| Financial tracking | Yes — expenses, equity, budgets | No | No | No — cost field on service record only |
| Document / photo storage | Yes — receipts, warranties, manuals | Yes — floor plans, receipts | Yes — manuals, receipts | No — notes field only |
| Contractor identity fields (vehicle, national ID) | No | No | No | Yes — differentiator for managed property environments |
| Always-on cockpit display mode | No | No | No | Yes — primary UX pattern |
| Mobile app | Yes (iOS + Android) | Yes (iOS + Android) | Was available | No — responsive web only |

**Key competitive gap:** No consumer home management app targets managed-property environments (building managers, landlords with on-site teams) where contractor identity verification is part of the workflow. HomeZada and Homer are squarely aimed at suburban homeowners. Homey's contractor identity fields + always-on cockpit fills a gap none of them address.

---

## Sources

- [HomeZada — Homeowners Features](https://www.homezada.com/homeowners) — official product pages, HIGH confidence
- [HomeZada — Maintenance Feature](https://www.homezada.com/homeowners/home-maintenance) — official, HIGH confidence
- [Homer — Home Management App](https://homer.co/) — official site (limited content), MEDIUM confidence
- [Homer — App Store Listing](https://apps.apple.com/us/app/homer-the-home-management-app/id1250049341) — MEDIUM confidence
- [Centriq Shutting Down — Dib Blog](https://dib.io/blog/centriq-shutting-down-alternative) — confirms Centriq closure Jan 2025, HIGH confidence
- [HomeLedger — Best Home Maintenance Apps 2025](https://www.homeledger.app/resources/best-home-maintenance-tracking-apps-for-2025-and-what-makes-ours-different) — competitor analysis + feature comparison, MEDIUM confidence
- [NewHomeSource — 10 Best Apps for Managing Your Home](https://www.newhomesource.com/learn/10-best-apps-managing-new-home/) — multi-app feature survey, MEDIUM confidence
- [Buildium — Best Property Maintenance Software 2026](https://www.buildium.com/blog/best-property-maintenance-software/) — property management feature landscape, MEDIUM confidence
- [Smashing Magazine — Notification UX Design Guidelines 2025](https://smashingmagazine.com/2025/07/design-guidelines-better-notifications-ux/) — notification UX best practices, HIGH confidence

---
*Feature research for: Home Management (Maintenance + Contractor/Service History)*
*Researched: 2026-04-03*
