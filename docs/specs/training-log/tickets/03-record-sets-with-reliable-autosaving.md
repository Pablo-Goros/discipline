# 03: Record sets with reliable autosaving

**Spec:** [Training Log](../spec.md)
**Status:** done

## What to build

Make an existing workout draft usable for actual logging: add, edit, and remove sets for its fixed exercises, recording repetitions or seconds and optional kilograms. Automatically persist valid changes, show save state, and support retry and cross-device stale-edit recovery without losing visible unsaved input.

Deliver set storage and constraints, revision-checked draft mutation contracts, serialized client saves, responsive logging controls, and browser failure/concurrency coverage. Save requests identify the draft and expected revision; success supplies persisted state/revision, while invalid, stale, and failed saves are distinguishable. Completion and previous-performance reference displays are later slices.

## Acceptance criteria

- [x] Users can add, edit, and remove ordered actual set entries without changing workout exercise membership or order.
- [x] Each exercise accepts only its fixed measurement: positive whole-number reps or positive whole-number seconds. Weight accepts nonnegative kilograms with up to two decimal places; blank and zero have the same meaning.
- [x] New actual values start blank. Incomplete or invalid entries remain clearly identifiable and cannot masquerade as valid saved sets.
- [x] Valid changes save automatically; saving, saved, validation, and persistence-failure states are visible and accessible.
- [x] Failed saves retain visible unsaved input and provide retry. A failure cannot falsely report Saved or erase a later local edit.
- [x] Client saves are serialized or otherwise ordered so older responses cannot roll back newer input. A stale server revision cannot overwrite newer persisted edits from another device.
- [x] Conflict recovery offers current saved information and retains the user's unsaved values for deliberate reconciliation rather than automatic silent merging.
- [x] Reload or normal synchronization on another device shows the acknowledged persisted sets and training date. No offline queue is introduced.
- [x] Set mutations validate ownership through the workout and its fixed exercise references; forged nested identifiers cannot change another workout/account.
- [ ] Browser tests cover weighted, zero-weight, reps, and seconds sets; save/retry failures; two-context stale writes; and late saves against discarded drafts. Terminal-state rejection remains part of the contract extended in ticket 04.

## Blocked by

- [02: Start, resume, and discard workout drafts](02-start-resume-and-discard-workout-drafts.md)

Verification: integrated checks passed; browser/migration execution pending under user-authorized bypass.

Checklist: checked criteria are implemented and source-reviewed with available automated checks. Browser acceptance criteria remain unchecked pending execution; isolated migration execution is also pending.
