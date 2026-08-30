---
quick_id: 260830-habit-creation-ux
status: complete
completed: 2026-08-30
---

# Improve habit creation and management UX summary

## Completed

- Replaced the free-text icon field with a searchable in-app picker containing more than 80 curated Lucide icons.
- Preserved rendering for existing free-text or emoji icon values while storing stable icon names for new selections.
- Made schedule fields conditional: daily has no extra control, weekly shows weekdays, and monthly shows the month-day input.
- Removed the post-creation redirect so creating a habit keeps the user on `/habits`.
- Collapsed edit and delete controls into an accessible three-dot dialog on each habit card.
- Reused the selected icons on both the Habits and Today pages.
- Added component tests for schedule switching and the built-in icon selection.

## Verification

- `pnpm lint` passed.
- `pnpm typecheck` passed.
- `pnpm test` passed: 6 files, 16 tests.
- `pnpm build` passed with all application routes compiled.
- `git diff --check` passed.
- All changed habit files pass Prettier. The repository-wide `pnpm format:check` remains blocked by the pre-existing modified generated file `next-env.d.ts`, which was left untouched.
