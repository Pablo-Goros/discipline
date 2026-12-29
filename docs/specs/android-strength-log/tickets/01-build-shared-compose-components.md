# 01: Build shared Compose components

**Spec:** [Discipline interaction and visual design](../ux.md#component-plan)
**Status:** in-progress

## What to build

Set up the Android project and build the shared Compose components the workout and History screens will use. Provide runnable previews with sample workout data so the controls can be tried on a phone or emulator before the training log is built.

## Setup pass

The Android app, shared theme, and component gallery are in place. The debug APK built and launched on the API 37 emulator, and the gallery was checked at default and enlarged text sizes. Choose the first controls before adding them or populating the gallery with workout samples. Review component states, numeric keyboard entry, long names, larger text, and TalkBack as the controls are added.

## Acceptance criteria

- [x] Build and launch the branded Android development app with the shared Compose theme. Define reusable color roles, typography, spacing, and shapes using the branding reference.
- [ ] Create primary, secondary, and destructive actions with consistent labels, disabled states, and touch targets. Show them in sample workout actions.
- [ ] Create labeled text and numeric fields with support for inline errors and hints. Review sample exercise-name, reps, and weight inputs, including a previous-set hint that stays separate from the entered value.
- [ ] Create exercise and workout rows, an empty state with a next action, and a confirmation dialog with clear cancel and destructive actions. Preview them with sample workout and History content.
- [ ] Review default, disabled, selected, empty, and error states where they apply. On a phone or emulator, check the numeric keyboard, long names, larger text, and TalkBack against the UX spec.

## Blocked by

None
