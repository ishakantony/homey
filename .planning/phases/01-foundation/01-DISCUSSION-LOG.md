# Phase 1: Foundation - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-03
**Phase:** 01-foundation
**Areas discussed:** Signup form fields, Login form extras, Auth error display, Post-auth landing

---

## Signup form fields

| Option | Description | Selected |
|--------|-------------|----------|
| Email + password only (Recommended) | Simplest — matches AUTH-01 exactly. No name fields, no confirm password, no terms. Fastest onboarding for self-hosted. | ✓ |
| Email + password + confirm | Adds password confirmation field for safety. Still no name or terms. | |
| Keep mockup fields, skip terms | Keep first/last name + email + password + confirm password, but drop the terms checkbox. Names stored for display. | |

**User's choice:** Email + password only
**Notes:** Matches AUTH-01 requirement exactly. Mockup name fields and terms checkbox dropped.

| Option | Description | Selected |
|--------|-------------|----------|
| 8 characters minimum (Recommended) | Simple length check — standard baseline, no complexity rules | ✓ |
| No requirements | Accept any password. Maximum freedom for self-hosted single-user. | |
| 8 chars + one number | Slightly stronger — length plus basic complexity | |

**User's choice:** 8 characters minimum
**Notes:** No complexity rules, just length.

---

## Login form extras

| Option | Description | Selected |
|--------|-------------|----------|
| Remove both (Recommended) | Clean login: just email + password + submit. JWT sessions persist by default. No password reset in MVP. | ✓ |
| Keep 'Remember me' only | Visual checkbox that controls session duration. Remove 'Forgot password?'. | |
| Keep both as placeholders | Preserve mockup layout. 'Forgot password?' shows 'coming soon'. Remember me functional. | |

**User's choice:** Remove both
**Notes:** JWT sessions handle persistence. Clean form with no out-of-scope elements.

---

## Auth error display

| Option | Description | Selected |
|--------|-------------|----------|
| Inline under fields (Recommended) | Red text below the relevant field. General errors as banner above form. | ✓ |
| Banner above form only | Single error message above the form for all errors. | |
| Toast notification | Floating toast in corner. | |

**User's choice:** Inline under fields
**Notes:** Field-level inline errors + banner for general auth failures.

| Option | Description | Selected |
|--------|-------------|----------|
| Vague message (Recommended) | 'Invalid email or password' — doesn't leak whether the email exists | ✓ |
| Specific field errors | 'No account with this email' or 'Wrong password' — reveals account existence | |

**User's choice:** Vague message
**Notes:** Standard security practice.

---

## Post-auth landing

| Option | Description | Selected |
|--------|-------------|----------|
| Minimal welcome page (Recommended) | Simple page at /dashboard showing 'Welcome to Homey' with user email and logout. Replaced by real dashboard in Phase 4. | ✓ |
| Redirect to / with auth check | Root route shows basic authenticated state. No dedicated page. | |
| Empty dashboard shell | Scaffold dashboard layout early. More work now, less rework later. | |

**User's choice:** Minimal welcome page
**Notes:** At /dashboard route. Proves auth works end-to-end.

| Option | Description | Selected |
|--------|-------------|----------|
| Full design system (Recommended) | Apply Homey palette, typography, card styling. Tests design system setup end-to-end. | ✓ |
| Minimal functional | Plain styled page. Design system only on auth pages. | |

**User's choice:** Full design system
**Notes:** Welcome page validates design system is properly configured beyond just auth pages.

---

## Claude's Discretion

- Docker Compose configuration details
- Drizzle migration setup and auto-run strategy
- Better Auth JWT configuration specifics
- Trade category seed data and seeding mechanism
- Tailwind design token extraction
- Loading states during auth form submission
- Responsive breakpoint behavior

## Deferred Ideas

None — discussion stayed within phase scope
