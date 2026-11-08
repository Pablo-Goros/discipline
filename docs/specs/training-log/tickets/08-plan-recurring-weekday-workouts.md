# 08: Plan recurring weekday workouts

**Spec:** [Training Log](../spec.md)
**Status:** done

## What to build

Let a user assign active routines to recurring weekdays and review their planned dated occurrences inside Training. Scheduling is optional and uses dates without exact times. New schedules start when configured, and edits or archiving preserve past plans rather than regenerating history from only the current rule.

Deliver owned schedule/occurrence persistence and migrations, validated schedule actions, responsive planning/review UI, and browser tests. Establish stable dated occurrence identities that later tickets can move, skip, and link to workouts. Starting a scheduled occurrence is introduced in ticket 10; this slice delivers usable routine planning independently of logging.

## Acceptance criteria

- [x] A user can assign an active routine to one or more recurring weekdays and see its dated occurrences in Training without entering exact times.
- [x] The same routine may repeat on several weekdays; different routines may be planned on the same date. Duplicate assignments cannot generate duplicate occurrences of the same rule/date.
- [x] New recurrence begins when configured and creates no invented past planned workouts. Calendar dates and weekday expansion follow the account's date/timezone conventions.
- [x] Editing a recurring schedule changes unstarted occurrences from today onward while retaining earlier occurrence dates and stable identities.
- [x] Storage/read contracts preserve individually moved/skipped and fulfilled occurrences once those extensions exist; recurrence expansion does not replace occurrence identity with a transient displayed date.
- [x] Archiving a routine stops its unstarted current/upcoming schedule, excludes it from new schedule choices, and preserves earlier occurrence history without deleting the routine.
- [x] Merely scheduling a workout does not create a workout draft, completed session, or habit completion.
- [x] Schedule mutations validate routine ownership server-side, reject foreign references, and include their records in account deletion.
- [ ] Desktop/phone browser tests demonstrate recurring planning, multiple routines on a date, rule edits, and archive outcomes. Focused rule tests cover weekday/date boundaries where useful.
- [x] The schedule read model distinguishes a planned occurrence from its routine and later actual workout, permitting actual training dates to differ without redefining occurrence identity.

## Blocked by

- [01: Create exercises and manage routines](01-create-exercises-and-manage-routines.md)

Verification: integrated checks passed; browser/migration execution pending under user-authorized bypass.

Checklist: checked criteria are implemented and source-reviewed with available automated checks. Browser acceptance criteria remain unchecked pending execution; isolated migration execution is also pending.
