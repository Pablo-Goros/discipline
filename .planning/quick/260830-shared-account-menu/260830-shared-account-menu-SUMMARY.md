---
quick_id: 260830-shared-account-menu
status: complete
completed: 2026-08-30
---

# Shared account menu summary

## Completed

- Added a reusable account menu with initials, identity context, Settings, and Sign out.
- Replaced the desktop sidebar's direct Settings and Sign out actions with the account menu.
- Replaced the mobile Settings icon with the same account menu.
- Preserved the existing sign-out pending state and redirect behavior.

## Verification

- `git diff --check` passed.
- `pnpm lint` passed.
- `pnpm typecheck` passed.
- `pnpm test` passed: 5 files, 14 tests.
