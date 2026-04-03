# Phase 2: Home Management - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-03
**Phase:** 02-home-management
**Areas discussed:** First-time user flow, Home selector behavior, Sidebar navigation, Home delete & edit

---

## First-time user flow

### After signup redirect

| Option | Description | Selected |
|--------|-------------|----------|
| Auto-redirect after signup | Signup completes -> user lands directly on /create-home. No intermediate page. | ✓ |
| Welcome page with CTA button | Brief welcome screen with a "Create your first home" button. | |
| Dashboard empty state with prompt | Dashboard shows empty state saying "Create your first home to get started". | |

**User's choice:** Auto-redirect after signup
**Notes:** None

### Create-home page layout

| Option | Description | Selected |
|--------|-------------|----------|
| Centered card layout | Same visual pattern as login/signup — centered card with gradient top border, floating orbs. | ✓ |
| Inside the sidebar layout | Show the sidebar shell (empty nav) with the create-home form in the main content area. | |

**User's choice:** Centered card layout
**Notes:** Matches the create-home.html mockup exactly.

### Post-create landing

| Option | Description | Selected |
|--------|-------------|----------|
| Dashboard for that home | Straight to the dashboard with sidebar — the home is selected, user is fully in the app. | ✓ |
| Home selector page | User sees the selector page with their one home listed. | |

**User's choice:** Dashboard for that home
**Notes:** None

### Returning user first screen

| Option | Description | Selected |
|--------|-------------|----------|
| Home selector page | Always land on the selector page. User picks which home to manage. | ✓ |
| Last-used home's dashboard | Remember which home was active last and go straight to its dashboard. | |
| You decide | Claude picks the best approach during implementation. | |

**User's choice:** Home selector page
**Notes:** Matches the dedicated-page decision in PROJECT.md.

---

## Home selector behavior

### Active home indicator

| Option | Description | Selected |
|--------|-------------|----------|
| Show active badge on last-used home | The home the user was last viewing gets the "Active" badge from the mockup. | ✓ |
| Flat list, no active indicator | All homes look the same. Every visit is a fresh choice. | |
| You decide | Claude picks during implementation. | |

**User's choice:** Show active badge on last-used home
**Notes:** None

### Add home from selector

| Option | Description | Selected |
|--------|-------------|----------|
| Same centered create-home page | Clicking "Add new home" navigates to /create-home — same form used for first-time setup. | ✓ |
| Modal overlay on selector page | A modal slides in with the create-home form. | |

**User's choice:** Same centered create-home page
**Notes:** Consistent, less code.

### Single home behavior

| Option | Description | Selected |
|--------|-------------|----------|
| Always show selector | Even with 1 home, user sees the selector. Consistent experience. | ✓ |
| Auto-skip to dashboard with 1 home | If user has exactly 1 home, bypass the selector. | |

**User's choice:** Always show selector
**Notes:** None

---

## Sidebar navigation

### Nav items scope

| Option | Description | Selected |
|--------|-------------|----------|
| All nav items with empty shells | Build the full sidebar matching the mockup. Tasks/Contractors/Records pages show empty state. | ✓ |
| Only Dashboard + Switch Home | Minimal sidebar — just the working pages. | |
| You decide | Claude picks the approach. | |

**User's choice:** All nav items with empty shells
**Notes:** Sets up routes and navigation for Phase 3.

### Home name click behavior

| Option | Description | Selected |
|--------|-------------|----------|
| Navigate to home selector page | Clicking the home name takes you back to the home selector. | ✓ |
| Show a dropdown to switch homes | Inline dropdown in the sidebar listing all homes. | |
| Non-clickable, just context display | Just shows which home you're viewing. | |

**User's choice:** Navigate to home selector page
**Notes:** Same as "Switch Home" in footer, but more discoverable.

### Empty state design

| Option | Description | Selected |
|--------|-------------|----------|
| Friendly message + illustration hint | Centered message like "No tasks yet" with a subtle icon. No action button. | ✓ |
| Coming soon placeholder | A "Coming soon" badge or message. | |
| You decide | Claude picks the empty state design. | |

**User's choice:** Friendly message + illustration hint
**Notes:** No "coming soon" language. Features come in Phase 3.

---

## Home delete & edit

### Edit location

| Option | Description | Selected |
|--------|-------------|----------|
| Settings page under "Manage Homes" | The settings page (SETT-02) has a homes section. Users edit from there. | ✓ |
| Edit button on the home selector card | Each home card gets an edit icon. | |
| Both settings and selector | Edit available from both places. | |

**User's choice:** Settings page under "Manage Homes"
**Notes:** Aligns with SETT-02.

### Delete confirmation

| Option | Description | Selected |
|--------|-------------|----------|
| Modal dialog with type-to-confirm | "Type the home name to confirm deletion" — prevents accidental deletes. Warning explains cascading delete. | ✓ |
| Simple confirm modal | "Are you sure?" with Cancel/Delete buttons. No type-to-confirm. | |
| You decide | Claude picks the confirmation UX. | |

**User's choice:** Modal dialog with type-to-confirm
**Notes:** Warning text explains cascading delete (tasks, contractors, records).

### Deleting last home

| Option | Description | Selected |
|--------|-------------|----------|
| Redirect to create-home | If user deletes their only home, taken back to "Create your first home" flow. | ✓ |
| Redirect to home selector (empty state) | User sees the selector page with no homes — just the "Add new home" button. | |

**User's choice:** Redirect to create-home
**Notes:** App always needs at least one home context.

---

## Claude's Discretion

- Database schema design for `homes` table
- How "last-used home" is tracked
- Sidebar responsive behavior
- Exact empty-state icons and copy
- Settings page layout and structure
- Form validation behavior
- Loading states

## Deferred Ideas

None — discussion stayed within phase scope
