# 04: Finish workouts and review completed sessions

**Spec:** [Training Log](../spec.md)
**Status:** done

## What to build

Add explicit Finish workout behavior to a logged draft and provide chronological completed-workout history with session details. A user may finish a partial routine when at least one valid set exists. Completion frees the account to start another workout and unlocks the routine, while preserving the session's fixed exercise snapshot.

Deliver the persisted completion transition, server validation/idempotency, finish/history UI, and browser tests. This ticket establishes authoritative completed-workout records for later exercise history and consistency views, without adding separate completion-credit copies. Goal/calendar presentation is introduced in ticket 07.

## Acceptance criteria

- [x] Finish workout requires at least one valid persisted set anywhere in the workout; exercises without logged sets do not prevent partial completion.
- [x] Pending edits must be persisted/reconciled before completion. Failed or invalid pending edits cannot be silently dropped by Finish workout.
- [x] Finishing is atomic and retry-safe: repeated requests produce one completed workout, not duplicate records or credit.
- [x] Drafts and discarded drafts are absent from completed history. Each completed session appears once with training date, routine/session labels, fixed exercise order, and actual sets.
- [x] History and session details distinguish training date from save/finish timestamps and support multiple completed workouts on one date.
- [x] Finishing releases the single-draft slot and routine edit/archive lock. Later routine edits or exercise renames do not rewrite the stored session snapshot.
- [x] Delayed draft autosaves or stale finish requests cannot revert completed state, overwrite the completed session, or recreate a draft.
- [x] Completing training does not create, alter, or undo a habit completion.
- [x] Completed history/details are owner-scoped, and added persistence follows the existing account-deletion lifecycle.
- [ ] Desktop/phone browser tests demonstrate empty-completion rejection, partial completion, replayed finish, late saves, history after reload, and preserved session structure after subsequent routine edits.

## Blocked by

- [03: Record sets with reliable autosaving](03-record-sets-with-reliable-autosaving.md)

Verification: integrated checks passed; browser/migration execution pending under user-authorized bypass.

Checklist: checked criteria are implemented and source-reviewed with available automated checks. Browser acceptance criteria remain unchecked pending execution; isolated migration execution is also pending.
