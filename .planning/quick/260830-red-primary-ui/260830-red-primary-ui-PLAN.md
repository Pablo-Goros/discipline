---
quick_id: 260830-red-primary-ui
status: complete
created: 2026-08-30
---

# Make red the sole primary UI accent

## Objective

Remove blue styling from the application UI and consistently use the established red accent tokens for primary actions, active states, navigation links, and focus treatments.

## Tasks

1. Audit application source and tests for blue, sky, cyan, and indigo presentation styles.
2. Replace blue utility classes with the existing red design tokens, including hover and selected-state variants.
3. Run source-level color checks, formatting, type checking, and relevant tests.

## Verification

- No blue, sky, cyan, or indigo presentation classes remain in application source.
- Plan Today, Habits, and Today treatments on `/home` use the red primary palette.
- Type checking and relevant automated tests pass.
