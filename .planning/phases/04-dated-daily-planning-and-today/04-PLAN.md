# Phase 4 Plan: Dated Daily Planning and Today

## Goal

Let an account select a daily Must task and up to three Should tasks, then act on habits and all relevant task work from Today.

## Decisions

- A daily plan is identified by owner and owner-local `plannedFor` PostgreSQL `DATE`.
- A plan may temporarily have no Must because users can explicitly remove or replace it. Must and Should selections must be active, uncompleted owner tasks and cannot duplicate one another.
- Should entries preserve positions 1–3. The action validates the limit and replaces a date's set atomically.
- Plans retain soft-deleted task references for historical context. After midnight, a plan stays attached only to its original date; tasks follow their independent scheduled/overdue state.

## Implementation

1. Add DailyPlan and DailyPlanShould relations plus an additive migration.
2. Add plan input validation and atomic owner-scoped mutation actions.
3. Add a date-selectable plan editor with Must and up-to-three Should selection.
4. Extend Today with habits, Must, Should, scheduled, and overdue task lanes.
5. Run automated validation and record the deployment acceptance flow.
