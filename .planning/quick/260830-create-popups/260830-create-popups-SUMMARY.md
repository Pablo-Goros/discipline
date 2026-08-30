---
quick_id: 260830-create-popups
status: complete
completed: 2026-08-30
---

# Move creation forms into popups summary

## Completed

- Added a shared accessible form dialog with a primary trigger, responsive scrolling content, close control, overlay dismissal, and post-submit closing behavior.
- Replaced the always-visible task and habit creation cards with page-header buttons that open their existing fields in dialogs.
- Moved the weight entry form into the existing Add weight action, preserving the edit-today behavior when today's entry already exists.
- Added focused component coverage proving form fields stay hidden until the dialog opens and disappear when it closes.
- Preserved all existing server actions, validation, page revalidation, and user work already present in the affected page files.

## Verification

- `pnpm lint` passed.
- `pnpm typecheck` passed.
- `pnpm test` passed: 7 files, 17 tests.
- `pnpm build` passed with all application routes compiled.
- `git diff --check` passed.
