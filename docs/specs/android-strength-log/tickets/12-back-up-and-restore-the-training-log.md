# 12: Back up and restore the training log

**Spec:** [Discipline Android first release](../spec.md)
**Status:** ready-for-agent

## What to build

Export the complete training log to a user-chosen file and restore it into an app with no existing training data.

## Acceptance criteria

- [ ] From Settings, save a versioned backup to a location selected in Android’s document picker and see confirmation.
- [ ] Preview and restore into an empty app. Verify exercises, scheduled exceptions and links, finished and in-progress workouts, sets, and reminder preferences.
- [ ] Reject restore when training data already exists and explain why. Canceling the picker, selecting an invalid file, or interrupting import leaves the current database intact.
- [ ] Verify restored reminders are rebuilt from the recovered schedule and remain subject to notification permission on the destination phone.
- [ ] Show understandable export and restore error states with a way to retry.

## Blocked by

- [11: Receive due-day reminders offline](11-receive-due-day-reminders-offline.md)
