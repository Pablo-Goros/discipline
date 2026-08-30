---
quick_id: 260830-create-popups
status: complete
created: 2026-08-30
---

# Move creation forms into popups

## Objective

Keep the Tasks, Habits, and Weight pages focused on their content by showing creation forms only when the user opens an accessible popup.

## Tasks

1. Add a reusable creation dialog with an explicit trigger, close control, responsive sizing, and post-submit closing behavior.
2. Replace the always-visible task and habit creation cards with page-header actions that open their forms in dialogs.
3. Replace the always-visible weight entry card and anchor link with the same dialog interaction while preserving today's edit behavior.
4. Add focused component coverage and run formatting, lint, type checking, tests, and a production build.

## Verification

- Task, habit, and weight creation fields are absent until their corresponding action is activated.
- Each dialog is keyboard-accessible, closes through its close button or standard dialog dismissal, and retains the existing server actions.
- The popup remains usable at phone and desktop widths.
