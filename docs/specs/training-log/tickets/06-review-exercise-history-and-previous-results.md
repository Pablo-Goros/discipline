# 06: Review exercise history and previous results

**Spec:** [Training Log](../spec.md)
**Status:** done

## What to build

Provide a chronological recorded-set history for an exercise across completed workouts and routines. During logging, show the exercise's previous completed-workout results as reference beside blank new actual entries. Retain one history through renames while preserving historical session labels.

Deliver owner-scoped read behavior and any necessary indexes, responsive history/reference displays, and browser coverage. Read current authoritative completed records so corrections and deletions are reflected whenever those operations are available; this read capability does not need their editing UI as a prerequisite. Keep charts, rankings, and progress filters outside this slice.

## Acceptance criteria

- [x] An exercise's history shows training dates and actual set weights plus reps or seconds from completed workouts across all routines referencing the same exercise identity.
- [x] Separate exercise variants remain separate histories even when names are similar. Renaming does not split an identity or rewrite historical session labels.
- [x] Draft, discarded, and deleted workouts do not appear in completed-performance history. Stored corrections are reflected without maintaining a competing copy of performance records.
- [x] A workout exercise can show its most recent preceding completed results by training date, with a stable ordering for sessions sharing a date. A retrospectively logged workout does not treat later-dated training as preceding performance.
- [x] Reference results show associated weights and either reps or seconds, including meaningful empty states for an exercise without prior completed results.
- [x] Displaying reference values does not create, prefill, save, or count new actual sets; the user records new values explicitly.
- [x] Current exercise identity remains understandable when historical session labels differ after a rename.
- [x] Histories and reference reads enforce account ownership, including direct links and foreign exercise identifiers.
- [ ] Desktop/phone browser tests use the same exercise across multiple routines, both measurement modes, zero/nonzero weights, renames, and retrospective dates; they assert the displayed records and blank actual entries.
- [x] No chart, highest-weight/longest-time selector, best-repetition ranking, or progress/date-range filter is added.

## Blocked by

- [04: Finish workouts and review completed sessions](04-finish-workouts-and-review-completed-sessions.md)

Verification: integrated checks passed; browser/migration execution pending under user-authorized bypass.

Checklist: checked criteria are implemented and source-reviewed with available automated checks. Browser acceptance criteria remain unchecked pending execution; isolated migration execution is also pending.
