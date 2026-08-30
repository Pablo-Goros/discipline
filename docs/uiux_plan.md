# Discipline UI/UX and Weight Feature Implementation Plan

## Summary

- Implement a cohesive responsive design system across the entire app: sign-in, onboarding, Today, daily planning, tasks, habits, Weight, settings, navigation, and all loading, empty, pending, success, and error states.
- Preserve existing authentication, synchronization, habit, task, and planning behavior.
- Add Weight as a complete feature with daily kilogram entries, notes, goal tracking, averages, charts, editing, and deletion.
- Defer the combined Insights/Analytics route. Use its screenshot only as visual guidance.
- Begin implementation through `/gsd-execute-phase`; no repository changes are part of this planning task.

## Implementation Changes

### 1. Establish the authoritative design contract

- Before editing code, load the Figma design-to-code guidance and inspect the linked Figma file. Extract its exact:
  - Color roles and interaction-state colors.
  - Font families, weights, sizes, line heights, and letter spacing.
  - Spacing scale, component padding, layout gutters, and section gaps.
  - Borders, radii, shadows, icon dimensions, and component states.
  - Designed-screen dimensions and responsive intent.
- If Figma remains inaccessible, pause implementation until Editor access or exported specifications are available; do not approximate exact token values.
- Resolve source conflicts in this order:
  1. Existing product behavior and data-integrity rules.
  2. Figma tokens, components, and its completed screen.
  3. Local screenshots for layout and visual direction.
  4. General responsive and accessibility conventions.
- Use the attached red Discipline logo as the sole brand mark. Ignore all “Aurelia” branding and logos embedded in the reference screenshots.
- Preserve the user’s existing deletion of `docs/imgs/analytics_v1.png`.

### 2. Create the shared visual system and responsive shell

- Replace the provisional slate/blue styling in [globals.css](/C:/Users/Pablo/Documents/Projects/discipline/src/app/globals.css) with semantic Figma-derived tokens for surfaces, text, accent, danger, borders, focus, elevation, typography, and spacing.
- Enforce one named spacing scale throughout. Page gutters, cards, form fields, rows, and section stacks must use those tokens; avoid arbitrary per-screen spacing.
- Load the exact Figma fonts through `next/font`. Do not substitute an unavailable licensed font without approval.
- Add locally owned primitives for buttons, icon buttons, inputs, selects, check/radio controls, cards, dialogs/drawers, badges, navigation items, page headers, empty states, skeletons, and inline feedback.
- Add Lucide icons and selected Radix primitives. Add Recharts for responsive and accessible weight visualizations.
- Copy the supplied logo into the production asset location and use it in metadata/favicon, sign-in, desktop navigation, and the mobile app bar without recoloring or redrawing it.
- Replace the current protected header in [protected layout](</C:/Users/Pablo/Documents/Projects/discipline/src/app/(protected)/layout.tsx>) with:
  - A persistent desktop sidebar for Today, Plan, Tasks, Habits, Weight, and Settings.
  - A compact mobile app bar plus fixed bottom navigation for Today, Plan, Tasks, Habits, and Weight.
  - Refresh/sync status and sign-out in the desktop sidebar footer and mobile account menu.
  - Active-route states, safe-area padding, and no horizontal scrolling at 320 px.
- Require 44×44 px minimum touch targets, visible keyboard focus, semantic landmarks, reduced-motion support, contrast-compliant states, and dialog focus trapping/restoration.

### 3. Redesign every existing workflow

- **Sign-in and onboarding:** use the logo, Figma typography, compact explanatory copy, consistent form styling, inline errors, and responsive single-column layouts.
- **Today:** build the desktop two-column composition from the reference and stack it on mobile. Present Must, Should, scheduled, overdue, eligible habits, and a Weight summary while retaining current completion/undo and planning behavior.
- **Plan:** provide a focused date selector, searchable task list, one Must selector, zero-to-three Should selectors, a visible selection counter, disabled fourth selection, and a sticky mobile save action.
- **Tasks:** replace large independent cards and permanently open creation forms with a structured list, search, filters for existing states only, and create/edit dialogs or mobile drawers. Do not add screenshot-only categories such as Personal, Health, Work, or Focus.
- **Habits:** show today’s eligible habits, schedule-aware weekly/monthly summaries, and a 90-day consistency heatmap. Move create/edit controls into dialogs or drawers. Keep habits binary; do not add the screenshot’s quantity-based water or duration tracking.
- **Settings:** apply the same card, form, spacing, feedback, and danger-state primitives while preserving timezone confirmation and permanent account deletion.
- **Recovery states:** add route loading skeletons, actionable empty states, per-form validation, pending controls, success confirmation, and local retry messaging. Reserve the protected error boundary for unexpected failures.
- Refactor mutation forms to share a typed action-state result containing form-level and field-level errors. Completion controls remain server-confirmed, disable while pending, and reconcile through route revalidation and existing focus refresh.

### 4. Add the complete Weight feature

- Extend [Prisma schema](/C:/Users/Pablo/Documents/Projects/discipline/prisma/schema.prisma) with:
  - `WeightEntry`: owner, local `recordedOn` date, `weightKg` decimal, optional notes, timestamps, and cascading user relation.
  - A unique `(userId, recordedOn)` constraint and owner/date index.
  - A nullable current `weightGoalKg` on the user.
  - Reviewed SQL checks requiring weight and goal values to be greater than zero and no more than 1000 kg.
- Allow one entry per account-local calendar date, including historical dates but not future dates. Accept at most two decimal places and notes up to 500 characters.
- Default the entry form to today. If today already has an entry, expose “Edit today’s entry”; duplicate historical submissions return an inline error rather than silently overwriting data.
- Add owner-scoped create, update, delete, and goal-update server actions with Zod validation, route revalidation, pending feedback, and account-deletion cascade behavior.
- Add `/weight` with:
  - Current weight from the latest dated entry.
  - Inclusive 7-calendar-day and 30-calendar-day averages.
  - Current goal.
  - Responsive 3-month, 6-month, 1-year, and all-history ranges; default to 6 months.
  - Daily points, a rolling seven-day average, and a dotted current-goal line.
  - Monday–Sunday weekly averages for the latest seven calendar weeks, leaving weeks without entries empty.
  - Recent entries with change from the immediately preceding entry, notes indication, edit, and confirmed deletion.
  - Text summaries and tabular data so chart information is not visual-only.
- Add a compact Weight card to Today showing the latest entry, seven-day average, and goal. Provide a clear empty state when no entries or goal exist.
- Use date-only strings and the account timezone for all entry and range calculations; never derive a calendar date from browser-local `Date` behavior alone.

## Interfaces and Compatibility

- New route: `/weight`; optional query parameter `range=3m|6m|1y|all`, defaulting invalid or absent values to `6m`.
- New server action contracts for weight entry CRUD and goal updates.
- Shared typed form-action state for inline error and success feedback.
- Existing habit icon strings remain readable. New habits use a curated Lucide icon picker and persist stable icon names; unknown legacy strings render through a safe text/emoji fallback.
- No external API, Insights route, task categories, quantitative habits, offline mode, or authentication changes.

## Test and Acceptance Plan

- Unit-test weight validation, future-date rejection, daily uniqueness, latest-entry selection, changes, rolling averages, weekly buckets, date ranges, and empty datasets.
- Test owner isolation and create/update/delete/goal actions, including duplicate dates, invalid decimals, and account deletion cascade.
- Test habit heatmap and schedule-aware percentages across daily, weekday, monthly, newly created, and incomplete habits.
- Add desktop and mobile Playwright coverage for navigation, dialogs, task planning, task completion, habit completion/undo, Weight CRUD, goal changes, refresh behavior, keyboard access, and empty/error states.
- Add visual snapshots at a desktop reference viewport and Pixel 7 viewport. Compare critical spacing, color, typography, card boundaries, and responsive composition against Figma and the local references.
- Verify no horizontal overflow at 320 px, dialog focus behavior, visible focus states, reduced motion, chart text alternatives, and 44 px touch targets.
- Run `format:check`, lint, typecheck, unit tests, production build, and desktop/mobile E2E tests.
- Manually verify that planning remains achievable in under two minutes and habit completion/undo in under ten seconds on both phone and desktop.

## Assumptions

- Exact token values will come from Figma during the mandatory first implementation step.
- Weight uses kilograms only in this release and stores one entry per local date.
- Insights/Analytics remains deferred; `analytics_v4.png` is a visual-system reference only.
- The current authenticated multi-account application and all existing data-integrity rules remain authoritative.
