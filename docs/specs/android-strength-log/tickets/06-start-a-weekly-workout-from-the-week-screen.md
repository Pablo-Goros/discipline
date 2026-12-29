# 06: Start a weekly workout from the week screen

**Spec:** [Discipline Android first release](../spec.md)
**Status:** ready-for-agent

## What to build

Ship the functional week-first home screen. Schedule a routine on selected weekdays, pick a date, and launch a scheduled workout that keeps its link to that occurrence.

## Acceptance criteria

- [ ] The home screen opens on the current week with today selected. Move between weeks, choose a date, and see the applicable workouts or a useful no-workout state.
- [ ] Choose one or more weekdays for a routine. Dates show the correct due workouts across a month or year boundary, with multiple routines on the same date.
- [ ] Start a due workout with its routine name and ordered exercises. Its actual date and occurrence link remain distinct on completion. A later routine edit does not rewrite the saved workout.
- [ ] Resume is easy to find while a different day is selected. Starting another workout follows the single-live-workout rule.
- [ ] Compare the build with the week-first prototype. Check date labels, the selected state, screen-reader order, and the main action on a phone-sized screen.

## Blocked by

- [03: Resume a workout and see previous sets](03-resume-a-workout-and-see-previous-sets.md)
- [05: Create and edit routines](05-create-and-edit-routines.md)
