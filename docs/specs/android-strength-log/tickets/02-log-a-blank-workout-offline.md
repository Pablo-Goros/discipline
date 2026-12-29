# 02: Log a blank workout offline

**Spec:** [Discipline Android first release](../spec.md)
**Status:** ready-for-agent

## What to build

Use the branded Android app shell and shared Compose components to start a blank workout, create or reuse an exercise, record a set, finish, and reopen the saved workout from History.

## Acceptance criteria

- [ ] On a fresh install the exercise library and History are empty, and the first-use screen offers an obvious workout start action without sign-in.
- [ ] Create a named exercise from the workout, search and reuse it, and get a useful match when entering the same name with different casing or surrounding spaces.
- [ ] Save positive whole reps and a decimal load in kilograms. A blank or zero load displays as no added weight. Invalid reps or load leave the form open with clear feedback.
- [ ] Finish a workout with at least one valid set. In airplane mode, close and reopen the app and find the same dated workout, exercise, and set in History.
- [ ] Use the shared actions, fields, rows, and empty states in the working flow. Check the set editor with the numeric keyboard open and at increased system text size.

## Blocked by

- [01: Build shared Compose components](01-build-shared-compose-components.md)
