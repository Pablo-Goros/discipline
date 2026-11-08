# 09: Move and skip individual scheduled workouts

**Spec:** [Training Log](../spec.md)
**Status:** done

## What to build

Add date-only move and skip actions for individual scheduled occurrences in Training. Each exception affects that occurrence rather than the recurring weekday rule. Keep missed occurrences on their original dates and preserve identity and exception history through subsequent recurrence edits.

Deliver durable exception state and constraints, owner-scoped move/skip actions, responsive occurrence controls/status, and browser tests. This extends routine planning without requiring workout logging; fulfillment behavior is added in ticket 10.

## Acceptance criteria

- [x] A user can move a scheduled occurrence to a real calendar date without changing other occurrences or its recurring weekday assignments.
- [x] A moved occurrence retains its original identity and original occurrence date while displaying its destination date; refresh or recurrence expansion cannot produce a second copy at the old date.
- [x] Moving to a date already containing another occurrence of the same routine is rejected with useful feedback, preserving both prior records. Different routines on the same date remain allowed.
- [x] Skipping an occurrence persists a visible skipped status without deleting the recurring rule or future occurrences.
- [x] A missed occurrence remains on its planned date until explicitly moved; no automatic roll-forward or replacement draft occurs.
- [x] Recurrence edits preserve existing moved/skipped exceptions and their occurrence identities. Routine archiving preserves their historical context while stopping upcoming activity.
- [x] Invalid date inputs and foreign occurrence/routine identifiers cannot change schedule state, including through concurrent or repeated requests.
- [x] Mutations are atomic and refreshed views show one consistent occurrence state rather than partial date/status updates.
- [ ] Desktop/phone browser tests cover a move, a skip, an untouched missed occurrence, move collisions, recurring-rule edits after exceptions, and second-account isolation.
- [x] Focused rule coverage verifies exception expansion around week/month/year boundaries without testing private storage/query mechanics.

## Blocked by

- [08: Plan recurring weekday workouts](08-plan-recurring-weekday-workouts.md)

Verification: integrated checks passed; browser execution pending under user-authorized bypass.

Checklist: checked criteria are implemented and source-reviewed with available automated checks. Browser acceptance criteria remain unchecked pending execution; isolated migration execution is also pending.
