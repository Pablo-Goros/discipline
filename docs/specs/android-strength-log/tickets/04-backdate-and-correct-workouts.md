# 04: Backdate and correct workouts

**Spec:** [Discipline Android first release](../spec.md)
**Status:** ready-for-agent

## What to build

Add a workout after training and correct saved workout dates, exercises, or sets from History.

## Acceptance criteria

- [ ] Choose today or an earlier date and save a retrospective workout using the shared exercise picker and set validation. A future date has clear validation.
- [ ] Find both workouts when two are performed on the same date. Their order stays stable when reopening History.
- [ ] Correct a workout and see the change in its detail and history position. Leaving an unsaved correction preserves the saved workout.
- [ ] Completing or correcting a workout requires at least one valid set. Saved history updates only after the full edit succeeds.
- [ ] Verify a workout that crosses midnight retains its original date unless the lifter explicitly corrects it.

## Blocked by

- [02: Log a blank workout offline](02-log-a-blank-workout-offline.md)
