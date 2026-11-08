# 05: Correct and delete completed workouts

**Spec:** [Training Log](../spec.md)
**Status:** done

## What to build

Allow a user to correct a completed workout's actual sets and training date or delete an incorrect workout. Keep its exercise list and order fixed, preserve completion only when a valid set remains, and remove deleted workouts from authoritative completed records.

Deliver validated owner-scoped correction/deletion operations, necessary persistence changes, responsive detail/edit controls, and browser coverage. Use the same completed records consumed by history and later exercise/calendar/goal views, so those views do not retain independent stale credit. Scheduled-occurrence release is added when linking is introduced in ticket 10.

## Acceptance criteria

- [x] A completed workout's actual set values can be corrected, and sets can be added or removed for its existing exercises. Exercise membership and order remain fixed.
- [x] The same measurement and kilogram rules used during logging apply to corrections at the server boundary.
- [x] A correction cannot leave a completed workout without at least one valid set; failure preserves the prior completed record and user input for correction.
- [x] Training date can change to today or a real past date in the account timezone; impossible or future training dates are rejected.
- [x] Corrected dates and sets appear in completed history/details after save, reload, and normal second-device synchronization.
- [x] Deleting a completed workout removes its completed record and associated actual sets from review; repeating deletion does not restore records or subtract completion twice.
- [x] Corrections and deletions leave no independent completion-credit records that could survive a date change or removal. Existing read views refresh from authoritative records.
- [x] Stale/late requests cannot restore a deleted workout or silently overwrite newer completed-workout edits.
- [x] Another account cannot read, edit, or delete the workout by supplying its identifier or nested exercise/set identifiers.
- [ ] Browser tests cover retrospective corrections, invalid empty corrections, date changes across a Monday boundary, deletion, and reload/second-device outcomes. Calendar/goal projections and occurrence links remain the responsibility of their respective later slices.

## Blocked by

- [04: Finish workouts and review completed sessions](04-finish-workouts-and-review-completed-sessions.md)

Verification: integrated checks passed; browser/migration execution pending under user-authorized bypass.

Checklist: checked criteria are implemented and source-reviewed with available automated checks. Browser acceptance criteria remain unchecked pending execution; isolated migration execution is also pending.
