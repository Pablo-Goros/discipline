# Phase 3 Plan: Task Lifecycle and Backburner

## Goal

Let every account capture work in a backburner, schedule it by owner-local date, complete it from any task view, and distinguish overdue work.

## Decisions

- Tasks are soft-deleted with `deletedAt`, preserving their identity for the dated planning phase while excluding them from normal views.
- `scheduledFor` is PostgreSQL `DATE`; optional `scheduledTime` is an `HH:mm` wall-clock string. Neither is inferred from a browser timezone.
- A task is overdue only if it is undeleted, incomplete, scheduled before the owner's current local date.

## Implementation

1. Add per-user task persistence and an additive Prisma migration.
2. Add task input/date utilities and unit coverage for overdue state.
3. Add owner-scoped create, update, complete, reopen, and soft-delete server actions.
4. Add a responsive Backburner page with separate overdue, scheduled, and unscheduled sections.
5. Run automated checks; defer the credential-dependent live acceptance to deployment verification.
