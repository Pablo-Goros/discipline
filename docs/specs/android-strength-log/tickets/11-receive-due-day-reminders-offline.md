# 11: Receive due-day reminders offline

**Spec:** [Discipline Android first release](../spec.md)
**Status:** ready-for-agent

## What to build

Enable due-day reminders at one configurable local time and keep them aligned with the in-app schedule.

## Acceptance criteria

- [ ] Enable reminders from Settings, choose a time, and receive a local notification for a due workout in airplane mode with the app out of the foreground.
- [ ] Tap the reminder to find the relevant due workout. The schedule still works when notifications are disabled, and Settings shows permission status.
- [ ] After a move, skip, completion, or recurrence edit, stale alarms produce no misleading reminders. Two due workouts on the same day remain discoverable.
- [ ] Verify scheduling after a reboot and after changes to the device clock, time zone, or app reminder time.
- [ ] Use one shared occurrence calculation for the schedule and reminders, and explain approximate delivery near the chosen time.

## Blocked by

- [08: Move, skip, and log individual occurrences](08-move-skip-and-log-individual-occurrences.md)
