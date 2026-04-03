# Phase 1: Foundation - Context

**Gathered:** 2026-04-03
**Status:** Ready for planning

<domain>
## Phase Boundary

A running, deployable app with working authentication and the full design system applied to auth pages. Docker Compose starts the app and database, migrations run automatically, Better Auth handles email+password signup/login with JWT sessions, and auth pages match the Homey visual language.

</domain>

<decisions>
## Implementation Decisions

### Signup form fields
- **D-01:** Signup form has email and password fields only — no first/last name, no confirm password, no terms checkbox
- **D-02:** Minimum password requirement: 8 characters, no complexity rules

### Login form elements
- **D-03:** Login form has email and password fields only — "Remember me" checkbox and "Forgot password?" link removed from the mockup
- **D-04:** JWT sessions persist by default via Better Auth — no manual "remember me" toggle needed

### Auth error display
- **D-05:** Field-level validation errors display inline (red text below the relevant input field)
- **D-06:** General auth failures (wrong credentials) display as a banner above the form
- **D-07:** Login failure uses vague message ("Invalid email or password") — does not reveal whether the email exists

### Post-auth landing
- **D-08:** After login/signup, user lands on a minimal welcome page at `/dashboard` showing "Welcome to Homey" with user email and logout button
- **D-09:** Welcome page uses the full Homey design system (cream background, grain overlay, palette, typography) — serves as end-to-end design system validation
- **D-10:** This page gets replaced by the real dashboard in Phase 4

### Claude's Discretion
- Docker Compose configuration details (service names, ports, health checks)
- Drizzle migration setup and auto-run strategy
- Better Auth configuration specifics (JWT expiry, session table schema)
- Trade category seed data content and seeding mechanism
- Tailwind CSS configuration and design token extraction from mockups
- Loading states during auth form submission
- Responsive breakpoint behavior on auth pages

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Design system
- `.references/login.html` — Login page mockup: centered card layout, color palette, typography, form styling, grain overlay, floating background shapes, animations
- `.references/signup.html` — Signup page mockup: same visual language as login, card layout with sage-to-terracotta gradient top border

### Project requirements
- `.planning/REQUIREMENTS.md` — AUTH-01, AUTH-02, AUTH-03, INFR-01 through INFR-04, UI-02, UI-03, UI-05
- `.planning/PROJECT.md` — Tech stack constraints, design system details (palette, fonts, card patterns, animations)

### Stack documentation
- `CLAUDE.md` §Technology Stack — Better Auth 1.5.6 config, Drizzle adapter setup, bcryptjs for password hashing, version compatibility matrix

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- No existing code — greenfield project. All components built from scratch.

### Established Patterns
- No patterns yet. Phase 1 establishes the foundational patterns (auth flow, design tokens, component structure) that all subsequent phases build on.

### Integration Points
- HTML mockups in `.references/` define exact CSS variables, spacing, typography, and animation values to extract into the Tailwind/design system configuration
- Design tokens from mockups: `--cream: #FBF8F3`, `--sage: #7C9A82`, `--sage-deep: #5A7D62`, `--terracotta: #C67B5C`, `--charcoal: #2D3436`, `--warm-gray: #8B8680`, border-radius 24px cards, 14px input radius, pill buttons with 100px radius

</code_context>

<specifics>
## Specific Ideas

- Auth pages should match the mockup visual language closely: centered card with sage-to-terracotta gradient top border, floating blurred background shapes, grain overlay, staggered fadeSlideUp animations
- Logo format: "Home" in charcoal + "y" in sage (from mockup `.logo span` styling)
- Form inputs: cream background, 14px border-radius, sage focus ring (`0 0 0 3px rgba(124, 154, 130, 0.12)`)
- Submit buttons: charcoal pill with hover transition to sage-deep, translateY(-2px) lift on hover

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 01-foundation*
*Context gathered: 2026-04-03*
