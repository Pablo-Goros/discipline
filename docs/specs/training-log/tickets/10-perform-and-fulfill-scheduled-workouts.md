# 10: Perform and fulfill scheduled workouts

**Spec:** [Training Log](../spec.md)
**Status:** done

## What to build

Join scheduling to the workout lifecycle: start from a scheduled occurrence or explicitly attach an eligible occurrence when recording directly from a routine. Preserve the planned occurrence and actual training date separately, and fulfill an occurrence through at most one linked workout.

Deliver the durable ownership-consistent unique link and migrations, lifecycle/link/release actions, responsive schedule-to-workout controls, and browser tests. Extend discard and completed-workout deletion to release the occurrence without removing its plan or manufacturing another completion. This slice depends on correction/deletion behavior and move/skip exceptions so the whole linked lifecycle is demonstrable.

## Acceptance criteria

- [x] Starting an eligible scheduled occurrence opens a draft from its routine and records the occurrence link while honoring the one-draft-per-account rule and routine lock.
- [x] An already linked occurrence opens its existing draft or completed workout rather than starting another. Concurrent starts cannot create two linked workouts or fulfill one occurrence twice.
- [x] Skipped occurrences and archived routines cannot be started. Other existing drafts direct the user to resolve the active session first.
- [x] Starting directly from a routine can remain unscheduled or explicitly link an eligible occurrence; names/dates do not silently infer a link, and foreign or incompatible routine/occurrence references are rejected.
- [x] The selected actual training date may differ from the planned date, including another week. Completion details/history retain that actual date and the distinct scheduled occurrence.
- [x] Completing a linked draft fulfills its occurrence once. Replayed completion and stale saves cannot duplicate fulfillment or change a finished session.
- [x] Discarding a linked draft or deleting its completed workout releases the occurrence. The resulting unfulfilled status follows its scheduled date, without restoring a deleted actual workout or earning credit.
- [x] Correcting a linked workout's actual sets/date preserves its occurrence identity and does not rewrite the planned date. Any existing calendar/goal/history view reads the corrected actual completion records.
- [x] Moved occurrence identity survives start and completion; schedule/recurrence updates preserve linked records and prior fulfillment rather than detaching or duplicating them.
- [ ] Desktop/phone and two-context browser tests cover moved/late performance, explicit linking, skip rejection, duplicate starts/finish, deletion/discard release, and account isolation through the running app.

## Blocked by

- [05: Correct and delete completed workouts](05-correct-and-delete-completed-workouts.md)
- [09: Move and skip individual scheduled workouts](09-move-and-skip-individual-scheduled-workouts.md)

Verification: integrated checks passed; browser/migration execution pending under user-authorized bypass.

Checklist: checked criteria are implemented and source-reviewed with available automated checks. Browser acceptance criteria remain unchecked pending execution; isolated migration execution is also pending.
