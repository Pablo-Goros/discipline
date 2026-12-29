# 08: Move, skip, and log individual occurrences

**Spec:** [Discipline Android first release](../spec.md)
**Status:** needs-spec

## What to build

Adjust a single planned workout from Schedule and log a session against its occurrence even when the date performed differs. Resolve the cases below with the owner before implementing the move workflow.

## Open decisions

- Upper repeats on Mondays and Fridays. One Monday has been moved to Friday. If the rule changes to Tuesdays and Fridays, the regular Friday stays. Decide what happens to the moved Monday.
- Decide what the move flow offers when the destination already has an occurrence of the same routine.
- Decide when a moved occurrence counts as skipped if its new date passes without a workout.

## Acceptance criteria

- [ ] Move or skip one occurrence and reopen Schedule. Only that occurrence’s effective date or status changes.
- [ ] Once a later occurrence of the same routine is due, an older untouched occurrence is skipped if it is incomplete and has no live workout.
- [ ] Two different routines due on the same day remain separately actionable.
- [ ] The agreed moved-workout cases have examples and expected outcomes in the spec. Verify each outcome from the schedule UI.
- [ ] Backfill a workout against a past or skipped occurrence. History uses the actual training date and the occurrence shows the completion once, with no change to later dates.

## Blocked by

- [04: Backdate and correct workouts](04-backdate-and-correct-workouts.md)
- [07: Add interval schedules and edit recurrence](07-add-interval-schedules-and-edit-recurrence.md)
