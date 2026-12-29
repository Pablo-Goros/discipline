# 03: Resume a workout and see previous sets

**Spec:** [Discipline Android first release](../spec.md)
**Status:** ready-for-agent

## What to build

Make the live logging loop recoverable and fast to use at the gym. Resume saved sets and use prior workout numbers as a reference while entering current sets.

## Acceptance criteria

- [ ] During a live workout, record multiple exercises and sets, leave the app or kill its process, and resume the same workout from its committed sets.
- [ ] Starting a different live workout offers Resume or Discard. Discard requires confirmation when sets would be lost, and only one live workout can exist after repeated taps.
- [ ] Use the matching set position from the most recent earlier completed workout as labeled reps and load hints. Keep the exact previous results accessible when no matching position exists.
- [ ] Saving uses the current reps and load. Past values remain hints, and a blank load records no added weight.
- [ ] Verify the entry action stays reachable with the keyboard open and that a failed save leaves the entered values available for retry.

## Blocked by

- [02: Log a blank workout offline](02-log-a-blank-workout-offline.md)
