# Phase 2: Home Management - Context

**Gathered:** 2026-04-03
**Status:** Ready for planning

<domain>
## Phase Boundary

Authenticated app shell with 260px sidebar navigation and full home CRUD. Users can create, switch between, edit, and delete homes. The home selector is a dedicated page. All authenticated pages render inside the sidebar layout. Empty-state shell pages exist for Tasks, Contractors, and Records (features built in Phase 3).

</domain>

<decisions>
## Implementation Decisions

### First-time user flow
- **D-01:** After signup, user is auto-redirected to `/create-home` — no intermediate welcome page, no extra clicks
- **D-02:** Create-home page uses the centered card layout (same visual pattern as login/signup — floating orbs, grain overlay, gradient top border). Matches `create-home.html` mockup exactly.
- **D-03:** After creating their first home, user lands directly on that home's dashboard (inside the sidebar layout — fully in the app)
- **D-04:** The current placeholder welcome page at `/dashboard` is replaced by this flow

### Home selector behavior
- **D-05:** Returning users always land on the home selector page after login, regardless of how many homes they have
- **D-06:** Home selector always appears, even with only 1 home — consistent experience, "Add new home" always visible
- **D-07:** Last-used home shows the "Active" badge (sage-light background, "Active" pill) from the mockup
- **D-08:** "Add new home" button navigates to the same `/create-home` page used for first-time setup — consistent, less code

### Sidebar navigation
- **D-09:** Full sidebar matching the dashboard mockup: Logo, home name (with pin icon), nav section (Dashboard, Tasks, Contractors, Records), footer section (Settings, Switch Home)
- **D-10:** All nav items are built in Phase 2, even though Tasks/Contractors/Records are empty-state shells
- **D-11:** Clicking the home name in the sidebar navigates to the home selector page (same as "Switch Home" in footer, but more discoverable)
- **D-12:** Empty-state list pages show a friendly centered message + subtle icon (e.g., "No tasks yet") — no action buttons, no "coming soon" language. Features come in Phase 3.

### Home delete & edit
- **D-13:** Home editing is accessed from the Settings page under a "Manage Homes" section (aligns with SETT-02)
- **D-14:** Delete confirmation uses a modal dialog with type-to-confirm: user must type the home name to confirm. Warning text explains cascading delete (all tasks, contractors, records for that home are removed).
- **D-15:** Deleting the last/only home redirects user to the create-home page — the app always needs at least one home context

### Claude's Discretion
- Database schema design for `homes` table (columns, types, relations to user)
- How "last-used home" is tracked (DB column vs cookie/localStorage)
- Sidebar responsive behavior (collapse on mobile, hamburger menu, etc.)
- Exact empty-state icons and copy for Tasks/Contractors/Records pages
- Settings page layout and structure
- Form validation behavior on create/edit home
- Loading states during home creation/deletion

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Design mockups
- `.references/home-selector.html` — Home selector page: centered card-per-home layout, home type icons (house/condo/apartment), active home indicator with sage-light background and "Active" pill, "Add new home" sage outline pill button, staggered fadeSlideUp animations
- `.references/create-home.html` — Create home form: centered card with gradient top border, home name/address text inputs, 4-column home type radio grid (House/Apartment/Condo/Other) with icon+label, charcoal pill submit button
- `.references/dashboard.html` — Full app shell: 260px sidebar (logo, home name with pin icon, Menu nav section with Dashboard/Tasks/Contractors/Records, footer with Settings/Switch Home), main content area with topbar, CSS variables for sidebar-w (260px) and topbar-h (72px)

### Project requirements
- `.planning/REQUIREMENTS.md` — HOME-01 through HOME-06, UI-01, UI-04, UI-06
- `.planning/PROJECT.md` — Tech stack constraints, design system details, key decisions (home selector is dedicated page, contractors scoped per home)

### Stack documentation
- `CLAUDE.md` §Technology Stack — Drizzle ORM schema patterns, Better Auth session access, Zod validation

### Prior phase context
- `.planning/phases/01-foundation/01-CONTEXT.md` — Phase 1 decisions: auth error display patterns, form input styling specs, design token extraction approach

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `app/(auth)/layout.tsx` — Centered card layout with floating orbs pattern. Can be reused or adapted for home-selector and create-home pages (same visual pattern).
- `app/layout.tsx` — Root layout with font variables (`--font-dm-serif-display`, `--font-plus-jakarta-sans`) and base Tailwind classes already applied.
- `app/globals.css` — Design tokens: `bg-cream`, `text-sage-deep`, `text-charcoal`, etc. via Tailwind v4 `@theme` block.
- `lib/auth.ts` — Better Auth config with `auth.api.getSession()` pattern for server-side session checks.
- `lib/auth-client.ts` — Client-side auth utilities.
- `lib/db/schema.ts` — Existing schema exports `tradeCategories` and auth tables. Home schema will be added here.
- `lib/db/auth-schema.ts` — Auth tables: `user` (text ID), `session`, `account`, `verification`. User ID is `text` type — home table FK must match.

### Established Patterns
- Route groups: `(auth)` for unauthenticated pages, `(app)` for authenticated pages
- Server-side auth check via `auth.api.getSession({ headers: await headers() })` with redirect to `/login` on failure
- Drizzle schema-as-code with `pgTable()`, `uuid()`/`text()` IDs, `timestamp()` defaults
- Inline styles for background orbs in auth layout (could be refactored to CSS classes)

### Integration Points
- `app/(app)/dashboard/page.tsx` — Currently renders a welcome card; needs to become the home dashboard with sidebar layout
- `app/(app)/` route group — Needs a layout.tsx with the sidebar component wrapping all authenticated pages
- `app/api/auth/[...all]/route.ts` — Better Auth route handler (already exists)
- Post-signup redirect: currently goes to `/dashboard`, needs to redirect to `/create-home` for users with no homes

</code_context>

<specifics>
## Specific Ideas

- Home selector and create-home pages use the same centered card visual pattern as auth pages (orbs, grain, animations) — they are "pre-app-shell" pages, not inside the sidebar layout
- The sidebar is the app shell boundary — once a home is selected, everything renders inside it
- Home type selector in create form uses a visual 4-column radio grid with icons per the mockup, not a plain dropdown
- Active home card on selector has sage-light background with left sage border and "Active" pill badge (uppercase, 0.62rem, sage-deep on sage-20% background)
- Each home card shows: type icon (colored background), home name (DM Serif Display), address (warm-gray), type badge pill

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 02-home-management*
*Context gathered: 2026-04-03*
