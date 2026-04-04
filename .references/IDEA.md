# Homey

**Your home, beautifully managed.**

Homey is a home management web app that helps homeowners and renters track, organize, and stay on top of everything about their living space. It replaces the scattered sticky notes, spreadsheets, and mental checklists people use to manage their homes with one calm, organized tool.

## Problem

Homeownership and home upkeep come with an invisible mental load. People forget when they last serviced the AC, can't find the plumber's number from two years ago, miss tax deadlines, lose track of cleaning routines, and waste time searching for things they know they own but can't locate. Most of this information lives in someone's head, scattered emails, or a neglected spreadsheet.

## Solution

Homey is a single place to remember everything about your home so you don't have to. It's not a smart home controller or an IoT dashboard — it's a personal knowledge base and task manager built specifically for home life.

## Target Audience

- **Homeowners** managing their first or long-term home
- **Renters** who want to stay organized and document their space
- **Property managers** overseeing multiple units
- **Families** sharing household responsibilities
- **First-time buyers** overwhelmed by the maintenance that comes with ownership

## Positioning

Homey sits at the intersection of productivity apps and home life. It's not a project management tool repurposed for homes — it's purpose-built for the rhythms of domestic life. The tone is warm, approachable, and trustworthy. It should feel like a well-organized home: everything in its place, nothing overwhelming.

## Business Model

- **Free tier**: One home, core features
- **Paid tier**: Multiple homes, advanced insights, spending tracking, shared household access
- No credit card required to start

## Design Principles

- **Calm over busy**: The interface should reduce stress, not add to it
- **Warm and human**: Soft greens, cream tones, terracotta accents — not cold corporate blue
- **Trust-first**: People are logging personal details about their home; the experience must feel safe and reliable
- **Simple by default**: No learning curve, no complex onboarding — up and running in three minutes
- **Built for real life**: Designed around how households actually work, not how software thinks they should

---

## MVP Specification

### Tech Stack

- **Framework**: Next.js (App Router)
- **Database**: PostgreSQL
- **ORM**: Drizzle
- **Auth**: NextAuth (email + password, no email verification)
- **Styling**: Plain Tailwind CSS
- **Deployment**: Self-hosted via Docker Compose

### User Model

- Single-user (no shared households, no assignment)
- Email + password authentication
- No social login, no email verification
- User can start immediately after sign-up

### MVP Features

The MVP ships with two core features: **Home Maintenance Tracking** and **Contractor & Service History**, wrapped in a cockpit-style dashboard.

---

### Core Concepts

#### Home

- A user can have **multiple homes**
- Each home is an isolated container for tasks, contractors, and service records
- Fields:
  - Name (e.g., "My Condo at Maple Street")
  - Address
  - Type (house / apartment / condo / other)
- Deleting a home permanently deletes all associated data (with confirmation dialog)

#### Maintenance Task

- Fields:
  - Task name
  - Description (optional)
  - Frequency (daily / weekly / monthly / yearly / custom interval)
  - Next due date
  - Status (pending / due / overdue)
  - Linked contractor (optional)
  - Multiple reminders (user-configurable, e.g., "3 days before", "on the day")
  - Belongs to a home
- When marked as "done":
  - Optionally creates a service record (contractor, cost, date, notes)
  - Resets to next occurrence based on frequency
- No completion history tracking in MVP

#### Contractor

- Scoped to a single home (same contractor at different homes = separate entries)
- Fields:
  - Name
  - Phone number
  - Email (optional)
  - Trade / category (predefined list, configurable in DB)
  - Vehicle number
  - National ID / Passport number
  - Notes (optional)

#### Service Record

- Created two ways:
  1. By completing a maintenance task (linked to task + contractor)
  2. Ad hoc / standalone (e.g., emergency plumber call)
- Fields:
  - Linked contractor (optional)
  - Linked task (optional)
  - Cost
  - Date of service
  - Notes (what was done, how it went)
  - Belongs to a home

#### Trade / Category

- Predefined list seeded in the database (plumber, electrician, HVAC, etc.)
- Configurable / extendable via DB

### Notifications

- In-app only (no email, no push)
- Tasks can have multiple reminders (e.g., "3 days before" and "on the day")
- User chooses when reminders fire relative to due date

### Pages & Navigation

1. **Login** — email + password
2. **Sign Up** — email + password, straight into app
3. **Home Selector** — dedicated page (not a dropdown), full context switch
4. **Create Home** — first thing a new user sees after sign-up
5. **Dashboard / Cockpit** — main screen per home
6. **Tasks List** — simple list, no filtering/sorting in MVP
7. **Contractors List** — simple list, no filtering/sorting in MVP
8. **Service Records** — central "all records" view; also accessible from contractor detail and task context
9. **Settings** — profile and home management

### Dashboard / Cockpit

- **Primary focus**: Overdue tasks and tasks due today (front and center)
- **Secondary**: Upcoming tasks
- **Auto-refresh**: Every 30 seconds (polling)
- **Always-on display**: Designed to be put full screen on an iPad or similar device
- **Aesthetic**: Apple Home / Home Assistant vibes — card-based, clean, glanceable

### Onboarding

- Sign up -> immediately taken to "Create your first home" form
- No tutorial or welcome screen

---

## Future Features (Out of Scope for MVP)

- Task completion history / analytics
- Smart scheduling (season-based, suggested intervals)
- Shared households / task assignment
- Rooms / areas concept
- Cleaning schedules
- Bills & tax reminders
- Home inventory & organization
- Social login (Google, Apple)
- Email / push notifications
- Data export (CSV)
- Task categories / tags
- Filtering and sorting on list pages
