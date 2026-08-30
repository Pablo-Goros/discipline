---
debug_id: 260830-habit-icon-picker-clipping
status: resolved
created: 2026-08-30
---

# Habit icon picker is clipped inside popups

## Symptom

Opening the icon picker in the habit creation popup does not show the picker completely.

## Root cause

The icon tray is absolutely positioned below its trigger while the surrounding form dialog uses `overflow-y-auto` to remain usable on short and mobile viewports. That overflow boundary clips the tray instead of letting it extend beyond the dialog.

## Fix

Render the icon tray in the normal form flow, give the picker a full-width grid row, and use responsive icon columns that fit narrow viewports. The dialog remains the single scrolling boundary.

## Verification

- The icon tray is no longer absolutely positioned.
- The habit picker occupies the full dialog width and pushes later fields down while open.
- Icon columns fit phone widths without horizontal clipping.
- `pnpm lint` passed.
- `pnpm typecheck` passed.
- `pnpm test` passed: 7 files, 18 tests.
- `pnpm build` passed with all application routes compiled.
- Targeted Prettier checks and `git diff --check` passed.
