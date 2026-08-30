---
quick_id: 260830-fold-plan-into-today
status: complete
created: 2026-08-30
---

# Fold planning into Today

## Objective

Make Today the primary place for daily execution and the entry point for editing priorities, while keeping the existing planning route available for focused and future-date planning.

## Tasks

1. Remove Plan from desktop and mobile primary navigation.
2. Remove the top-level “Plan today” action from the Today header.
3. Add an “Edit plan” action beside Today's priorities that links to the existing plan editor.
4. Run formatting, lint, type checking, and tests.

## Verification

- Primary navigation no longer contains Plan.
- Today always exposes an “Edit plan” action near Must and Should priorities.
- `/plan` remains functional and supports selecting another date.
