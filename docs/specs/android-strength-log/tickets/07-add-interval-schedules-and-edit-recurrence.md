# 07: Add interval schedules and edit recurrence

**Spec:** [Discipline Android first release](../spec.md)
**Status:** ready-for-agent

## What to build

Support every-N-calendar-day routines and edits that keep shared occurrences while applying the new rule prospectively.

## Acceptance criteria

- [ ] Choose an explicit first due date and a positive interval. An every-five-days routine keeps its dates through month and year boundaries.
- [ ] Show upcoming dates before saving a new rule. Changing Monday and Friday to Tuesday and Friday keeps the regular Friday occurrence once and replaces future Mondays.
- [ ] An interval edit applies from the selected start date. Finishing a workout early or late never changes the anchor or shifts future due dates.
- [ ] Previously completed workouts and their occurrence links remain visible after a rule edit. Stopping recurrence prevents new due dates while the routine and history remain available.
- [ ] Verify the recurrence editor makes the selected weekdays or the start date and interval clear before saving.

## Blocked by

- [06: Start a weekly workout from the week screen](06-start-a-weekly-workout-from-the-week-screen.md)
