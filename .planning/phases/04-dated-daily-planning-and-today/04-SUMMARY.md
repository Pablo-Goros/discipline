# Phase 4 Summary: Dated Daily Planning and Today

## Delivered

- Owner-local dated plans with an optional Must task and zero to three ordered Should tasks.
- Atomic, owner-scoped plan updates that reject deleted, completed, foreign, duplicate, and over-limit selections.
- A date-selectable Daily Plan editor that can replace or clear a date without changing underlying tasks or other dates.
- A unified Today view combining Must, Should, scheduled, overdue, and habit work with direct task completion actions.
- Historical plan references survive task soft deletion; incomplete tasks use their own schedule after midnight.

## Deployment acceptance

1. Apply migrations through `20260825160000_daily_planning`.
2. With a live Google account, create several tasks and set one Must plus up to three Should tasks for today.
3. Revise, clear, and revisit a different plan date; confirm underlying task dates do not change.
4. Confirm Today shows priorities, scheduled work, overdue work, and eligible habits from desktop and phone.
