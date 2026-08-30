---
quick_id: 260830-red-primary-ui
status: complete
completed: 2026-08-30
---

# Red primary UI summary

## Completed

- Replaced every blue application utility with the shared red accent tokens.
- Updated `/home` Today text, Plan today, Habits, task actions, habit actions, and links.
- Added a soft red selected-state token and applied red to native checkbox/radio controls and text selection.

## Verification

- Source audit found no blue, sky, cyan, or indigo presentation styles.
- `pnpm typecheck` passed.
- `pnpm test` passed: 5 files, 14 tests.
