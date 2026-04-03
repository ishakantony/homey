---
phase: 01-foundation
plan: "03"
subsystem: auth-ui
tags: [auth, ui, design-system, better-auth, tailwind]
dependency_graph:
  requires: [01-02]
  provides: [auth-pages, welcome-page, design-system-validation]
  affects: []
tech_stack:
  added:
    - "dotenv@17.4.0 — load .env in Node.js scripts outside Next.js runtime"
  patterns:
    - "Auth layout with BackgroundOrb components using inline styles for animation"
    - "Mixed Server/Client component: page.tsx (server) + WelcomeCard.tsx (client)"
    - "Client-side validation before authClient.signIn/signUp calls"
    - "CSS variables (var(--sage), etc.) used in inline styles for Tailwind-unavailable values"
    - "Migration scripts must call dotenv config() before accessing process.env.DATABASE_URL"
key_files:
  created:
    - app/(auth)/layout.tsx
    - app/(auth)/login/page.tsx
    - app/(auth)/signup/page.tsx
    - app/(app)/dashboard/page.tsx
    - app/(app)/dashboard/WelcomeCard.tsx
  modified:
    - scripts/migrate.ts
    - package.json
decisions:
  - "WelcomeCard extracted to separate file (WelcomeCard.tsx) rather than inline in page.tsx — cleaner separation of server and client code"
  - "Dashboard orbs included directly in WelcomeCard (not from layout) — avoids conflict with Phase 2 sidebar layout per plan guidance"
  - "Signup error handling uses generic duplicate-account message regardless of error code — covers all error shapes from Better Auth"
  - "dotenv added to load .env in migration scripts — Next.js auto-loads .env but Node.js tsx scripts do not"
metrics:
  duration: "~30 minutes"
  completed_date: "2026-04-03"
  tasks_completed: 3
  files_changed: 8
---

# Phase 01 Plan 03: Auth UI and Welcome Page Summary

Auth pages (login, signup) and placeholder dashboard welcome page built using the Homey visual language: centered white card with sage-to-terracotta gradient top border, 4 floating background orbs with CSS float animation, staggered fadeSlideUp entrance, DM Serif Display headings, Plus Jakarta Sans body, and full design token palette from globals.css. End-to-end auth flow verified by user: signup, login, session persistence, logout, and auth redirects all work correctly.

## What Was Built

### Task 1: Auth layout and login/signup pages

**`app/(auth)/layout.tsx`** — Shared auth chrome with 4 BackgroundOrb divs (fixed position, blurred, `aria-hidden="true"`, inline animation styles), centered container (`max-w-[440px]`, `z-index: 10`). Server Component.

**`app/(auth)/login/page.tsx`** — Client component with:
- Logo wordmark ("Home" + "y" in sage), tagline, staggered entrance animations
- White card: `borderRadius: 24px`, `padding: 40px`, gradient top border (`linear-gradient(to right, var(--sage), var(--terracotta))`)
- House SVG icon badge (52x52px, `bg-sage-light`, `borderRadius: 16px`)
- Email + password fields only (D-01, D-03)
- Client-side validation: email required, email format, password ≥8 chars (D-02)
- Field errors inline below inputs with `role="alert"` (D-05)
- Banner error: "Invalid email or password. Please try again." (D-07)
- Loading state: `aria-disabled`, `aria-busy`, spinner, all inputs disabled at 0.6 opacity
- `authClient.signIn.email()` → success: `router.push("/dashboard")`

**`app/(auth)/signup/page.tsx`** — Same structure with:
- Shield SVG icon badge
- "Create your account" title, "Get started — it only takes a minute" subtitle
- Email + password only — no name, confirm password, or terms checkbox (D-01)
- `authClient.signUp.email({ email, password, name: email.split("@")[0] })` (Better Auth requires name field)
- Banner error: "An account with this email already exists. Sign in instead." (D-06)

### Task 2: Dashboard welcome page

**`app/(app)/dashboard/page.tsx`** — Server Component:
- `auth.api.getSession({ headers: await headers() })` for session
- Redirects to `/login` if no session
- Passes `session.user.email` to `<WelcomeCard>`

**`app/(app)/dashboard/WelcomeCard.tsx`** — Client Component:
- Full visual chrome inline (orbs, centered container) — no `(app)/layout.tsx` created
- Same card styling: gradient border, 24px radius, 40px padding, box shadow
- "Welcome to Homey" heading, user email below
- "Sign out" button: `authClient.signOut()` → `router.push("/login")`
- "Signing out..." loading state

### Task 3: Full auth flow verification (human-verified)

User ran the complete end-to-end flow and confirmed all steps work:
- Unauthenticated visit to `/` redirects to `/login`
- Signup with email/password creates account and redirects to `/dashboard`
- Login with credentials redirects to `/dashboard`
- Session persists across browser refresh
- Logout redirects to `/login`
- Auth redirect (logged-in user visiting `/login`) redirects to `/dashboard`

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Migration script failed to load .env outside Next.js**
- **Found during:** Task 3 (user verification)
- **Issue:** `scripts/migrate.ts` ran via `npx tsx scripts/migrate.ts` (outside Next.js), so `.env` was never loaded. `DATABASE_URL` was undefined, causing connection failure and "user table doesn't exist" error at runtime.
- **Fix:** Added `dotenv` package and called `config()` at top of `scripts/migrate.ts` before any `process.env` access.
- **Files modified:** `scripts/migrate.ts`, `package.json`, `package-lock.json`
- **Commit:** 643c11c

## Known Stubs

- The `/dashboard` page is a Phase 1 placeholder — shows email and logout only. Per D-10, this gets replaced by the real dashboard in Phase 4. This is intentional and documented.

## Verification Status

**Task 3 (Checkpoint):** APPROVED by user — full auth flow verified working.

Build: PASS (with required env vars: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_BETTER_AUTH_URL`, `DATABASE_URL`)

## Self-Check: PASSED

- FOUND: app/(auth)/layout.tsx
- FOUND: app/(auth)/login/page.tsx
- FOUND: app/(auth)/signup/page.tsx
- FOUND: app/(app)/dashboard/page.tsx
- FOUND: app/(app)/dashboard/WelcomeCard.tsx
- FOUND: commit c1ffa95 (auth layout + login/signup pages)
- FOUND: commit fc347fb (dashboard welcome page)
- FOUND: commit 643c11c (migration fix — dotenv)
