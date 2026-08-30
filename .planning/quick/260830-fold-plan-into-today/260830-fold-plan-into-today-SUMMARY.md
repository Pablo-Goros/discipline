---
quick_id: 260830-fold-plan-into-today
status: complete
completed: 2026-08-30
---

# Fold planning into Today summary

## Completed

- Removed Plan from desktop and mobile primary navigation.
- Removed the redundant “Plan today” action from the Today header.
- Added an always-visible “Edit plan” action beside Today's priorities.
- Kept `/plan` and its date selector available for focused and future-date planning.

## Verification

- Prettier checks passed.
- `pnpm lint` passed.
- `pnpm typecheck` passed.
- `pnpm test` passed: 5 files, 14 tests.
- The running development server compiled `/home` and returned the expected authentication redirect for an unauthenticated request.
