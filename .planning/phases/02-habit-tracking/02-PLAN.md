# Phase 2 Plan: Habit Tracking

## Goal

Let each signed-in user create scheduled habits, complete or undo today's eligible habits, and inspect durable dated history.

## Decisions

- Store the owner's local creation day and completion day as PostgreSQL `DATE` values. The server derives both from the stored IANA timezone, never the browser clock.
- Daily schedules have no extra value; weekly schedules hold ISO weekdays (Monday = 1 through Sunday = 7); monthly schedules hold a day of month (1 through 31).
- A monthly schedule for a day absent from a month is skipped (for example, a 31st does not run in April).
- A composite unique constraint on habit and local date makes repeated/concurrent completion requests idempotent and preserves the one-completion-per-day invariant.
- Delete removes the habit and its completion records because this phase does not yet expose deleted habit history.

## Implementation

1. Add the Habit and HabitCompletion data model plus a reviewed Prisma migration.
2. Add pure schedule/date eligibility utilities with unit coverage.
3. Add authenticated server actions for scoped habit create, edit, delete, complete, and same-day undo operations.
4. Replace the foundation home with a responsive habit dashboard, management form, and history view.
5. Run formatting, type, unit, build, browser, and migration checks.
