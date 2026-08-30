---
quick_id: 260830-remove-today-backlinks-refresh
status: complete
completed: 2026-08-30
---

# Navigation cleanup summary

## Completed

- Removed the “Today” backlink from Tasks, Plan, and Habits.
- Removed the visible manual Refresh button from the desktop sidebar.
- Preserved automatic data refresh when the app regains focus or becomes visible.

## Verification

- `git diff --check` passed.
- Prettier checks passed for all changed application files.
- `pnpm typecheck` passed.
- `pnpm test` passed: 5 files, 14 tests.
