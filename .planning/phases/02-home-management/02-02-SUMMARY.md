---
phase: 02-home-management
plan: "02"
subsystem: ui
tags: [next.js, react, tailwind, server-actions, useActionState]

# Dependency graph
requires:
  - phase: 02-home-management-01
    provides: homes schema, createHome/selectHome server actions, BackgroundOrbs component

provides:
  - Pre-app layout with BackgroundOrbs for create-home and select-home routes
  - Create-home page with gradient-border card, name/address inputs, and 4-column HomeTypeGrid radio
  - Select-home page with home cards, Active badge, type icons, and "Add new home" link
  - HomeTypeGrid component — client component 4-column radio grid for home type selection
  - Sidebar component — 260px fixed sidebar with logo, home name link to /select-home, Menu nav
  - SidebarNav component — client component using usePathname for active state detection
  - App layout — auth guard, home guard, active home resolution from cookie, Sidebar integration

affects: [03-maintenance, dashboard-page, settings-page, all-app-pages]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - useActionState wrapper for server actions that return errors in client pages
    - Inline server action in map (use server in form action callback for selectHome)
    - SidebarNav as client component with usePathname active detection, Sidebar as server component
    - App layout as auth + home guard — all (app) pages get auth/home checks for free

key-files:
  created:
    - app/(pre-app)/layout.tsx
    - app/(pre-app)/create-home/page.tsx
    - app/(pre-app)/select-home/page.tsx
    - components/homes/HomeTypeGrid.tsx
    - components/sidebar/Sidebar.tsx
    - components/sidebar/SidebarNav.tsx
    - app/(app)/layout.tsx
  modified:
    - app/globals.css

key-decisions:
  - "useActionState wrapper pattern: createHome server action signature (formData) requires a thin client wrapper to match useActionState (state, formData) signature"
  - "Inline server actions in select-home map: each home card form uses async () => { 'use server'; await selectHome(home.id); } for per-card submission"
  - "SidebarNav receives variant prop (menu | footer) to share one component for both nav sections with different icon sizes per mockup"

patterns-established:
  - "Pattern 1: Pre-app pages (create-home, select-home) use (pre-app) route group with centered card layout — visually consistent with auth pages, semantically separate"
  - "Pattern 2: App layout is the single auth+home guard for all (app) pages — no per-page auth checks needed in Plan 03+"
  - "Pattern 3: useActionState wrapper — when a server action returns errors, wrap it in a client-side async function matching (prevState, formData) signature"

requirements-completed: [HOME-01, HOME-02, HOME-03, HOME-04, UI-01, UI-04]

# Metrics
duration: 4min
completed: 2026-04-03
---

# Phase 02 Plan 02: Home Management UI Summary

**Pre-app shell (create-home + select-home) and app shell (260px sidebar layout) — routing state machine with BackgroundOrbs centered pages and sidebar-wrapped authenticated routes**

## Performance

- **Duration:** 4 min
- **Started:** 2026-04-03T15:22:58Z
- **Completed:** 2026-04-03T15:26:36Z
- **Tasks:** 2
- **Files modified:** 8

## Accomplishments

- Pre-app layout, create-home page, and select-home page matching mockups exactly (gradient top border, 4-column type grid, home cards with Active badge)
- HomeTypeGrid client component with controlled radio state, per-type icon+color scheme, and smooth selection transitions
- App shell layout with 260px sidebar — Sidebar (server) + SidebarNav (client with usePathname), handling auth guard, home guard, and active home cookie resolution
- All (app) pages now get auth + home presence checked automatically via the layout

## Task Commits

1. **Task 1: Pre-app layout, create-home page, select-home page, HomeTypeGrid** - `dbcdb24` (feat)
2. **Task 2: App shell layout with sidebar** - `14fdf7c` (feat)

## Files Created/Modified

- `app/(pre-app)/layout.tsx` — Centered card layout with BackgroundOrbs for pre-app pages (post-auth, pre-home-selection)
- `app/(pre-app)/create-home/page.tsx` — Create home form: gradient top border card, name/address inputs, HomeTypeGrid, useActionState
- `app/(pre-app)/select-home/page.tsx` — Home selector: server-side fetch, home cards with Active badge, type icons, "Add new home" link
- `components/homes/HomeTypeGrid.tsx` — 4-column radio grid with per-type SVG icons and color scheme, controlled client component
- `components/sidebar/Sidebar.tsx` — 260px fixed sidebar: logo, home name link, Menu section, footer section
- `components/sidebar/SidebarNav.tsx` — Client component nav items with usePathname for active state highlighting
- `app/(app)/layout.tsx` — Auth guard + home guard + active home resolution + Sidebar rendering
- `app/globals.css` — Added --sidebar-w: 260px and --topbar-h: 72px CSS variables

## Decisions Made

- `useActionState` wrapper: `createHome` server action accepts `(formData)` but `useActionState` needs `(prevState, formData)`. Added a thin `createHomeAction` wrapper in the client component to bridge the signatures.
- Inline server actions in select-home map: each home card form uses an inline `async () => { "use server"; await selectHome(home.id); }` callback — eliminates need for a separate wrapper component per card.
- `SidebarNav` accepts a `variant` prop (`"menu" | "footer"`) to serve both nav sections from one component — footer uses 18px icons per mockup vs 20px for menu.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed useActionState type mismatch for createHome action**
- **Found during:** Task 1 (create-home page)
- **Issue:** `createHome(formData: FormData)` signature is not assignable to `useActionState`'s expected `(state: S, payload: FormData)` signature. TypeScript error TS2345 on useActionState call.
- **Fix:** Added `createHomeAction` wrapper function with `(_prevState: FormState, formData: FormData)` signature that calls `createHome` and normalizes the return type
- **Files modified:** `app/(pre-app)/create-home/page.tsx`
- **Verification:** `npx tsc --noEmit` exits 0
- **Committed in:** `dbcdb24` (Task 1 commit)

---

**Total deviations:** 1 auto-fixed (Rule 1 - Bug)
**Impact on plan:** Necessary for correctness — the wrapper is the idiomatic pattern when existing server actions don't match useActionState signature. No scope creep.

## Issues Encountered

None beyond the auto-fixed TypeScript type mismatch above.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- All (app) pages now render inside the 260px sidebar layout automatically
- Empty-state pages for Tasks, Contractors, and Records (Plan 03) will inherit the app shell
- Dashboard page (Plan 03) can remove its own auth check — the layout handles it
- Active home is available to all (app) pages via the cookie `homey_active_home`

---
*Phase: 02-home-management*
*Completed: 2026-04-03*
