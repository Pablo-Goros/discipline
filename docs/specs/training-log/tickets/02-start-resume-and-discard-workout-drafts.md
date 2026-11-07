# 02: Start, resume, and discard workout drafts

**Spec:** [Training Log](../spec.md)
**Status:** done

## What to build

Let a user choose an active routine in Training, start a durable workout draft, resume it after navigation or from another device, and discard it. Capture the routine's ordered exercise snapshot and selected training date when starting. Every workout originates from a routine, and the account can have only one draft.

Deliver draft persistence and constraints, owner-scoped lifecycle actions, responsive draft/start/resume controls, and browser tests. Coordinate routine editing and archiving with draft creation so that the routine remains locked throughout its unfinished workout, including races across devices. Actual set logging is introduced in ticket 03.

## Acceptance criteria

- [ ] An active routine containing exercises can start a draft; archived or empty routines cannot. Blank/ad hoc workouts are not offered.
- [ ] Starting records stable routine/exercise identities, historical labels, and exercise order. The workout cannot add, remove, or reorder exercises.
- [ ] Training date defaults to today in the account's confirmed timezone, allows past real calendar dates, and rejects impossible or future training dates regardless of browser timezone.
- [ ] A draft resumed on another date retains its selected training date until the user explicitly changes it.
- [ ] Saved draft identity, date, and fixed exercise list survive reload and are accessible through Training from PC and phone.
- [ ] A second start directs the user to resume or discard the existing draft. Simultaneous starts cannot create two drafts for one account; separate accounts can each have a draft.
- [ ] Editing or archiving a routine with an unfinished workout is rejected on every device, including competing start/edit requests. Other routines remain editable.
- [ ] Discarding a draft removes the unfinished session, unlocks its routine, permits a new start, and creates no completed-workout record or credit.
- [ ] All lifecycle operations and routine references enforce account ownership, and new records follow account-deletion behavior.
- [ ] Desktop/phone browser tests cover resume, discard, date validation, concurrent starts, and cross-device routine locking through the running app.

## Blocked by

- [01: Create exercises and manage routines](01-create-exercises-and-manage-routines.md)

Verification: integrated checks passed; browser/migration execution pending under user-authorized bypass.
