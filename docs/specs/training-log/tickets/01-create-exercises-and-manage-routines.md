# 01: Create exercises and manage routines

**Spec:** [Training Log](../spec.md)
**Status:** done

## What to build

Make routine planning usable from the new Training navigation entry on desktop and phone. Users manually create named exercises with a permanent repetitions-or-seconds measurement, reuse them across named routines, and edit each routine's ordered exercise list. Support exercise renaming and routine archiving without deleting stable identities.

Deliver the owned persistent records and migrations, validated server actions, responsive routine/exercise controls, and browser coverage for this slice. Establish isolated authenticated Playwright account/session fixtures backed by the test database, using the existing app boundary without interactive Google login or a production authentication bypass. Later tickets extend these fixtures rather than introducing another default testing architecture.

Follow the [domain glossary](../../../../GLOSSARY.md) and the spec's implementation and testing decisions. Workout-specific routine locks arrive in ticket 02; preserving completed records is exercised as workouts are introduced.

## Acceptance criteria

- [x] Training is accessible in desktop and mobile navigation, with usable empty states and routine create/edit controls.
- [x] Users can manually create an exercise with a nonblank name and either repetitions or seconds. No supplied library or performance-target fields are required.
- [x] Measurement changes are rejected server-side even before any sets exist; a different measurement requires a new exercise.
- [x] Previously created exercises can be reused across routines by identity. Similar names are not automatically merged, and variants can remain separate.
- [x] Renaming an exercise retains its identity and references from routines.
- [x] Named routines persist ordered exercise references; users can add, remove, and reorder them outside workouts. Empty names are rejected, and a routine with no exercises is not startable.
- [x] Archiving retires a routine without destructive removal of its identity or exercise references. Archived routines are clearly distinguished from active routine choices.
- [x] Reads, writes, and nested exercise references are account-scoped; another account cannot access or attach foreign exercises or routines. New records participate in account deletion.
- [ ] Migrations apply to an isolated database and authenticated browser tests demonstrate creation, reuse, rename, editing, archiving, and ownership boundaries at desktop and phone sizes.

## Blocked by

None

Verification: source checks passed. Authenticated Playwright and isolated migration execution pending (missing browser/test database credentials); bypass authorized by user.

Checklist: checked criteria are implemented and source-reviewed with available automated checks. Browser acceptance criteria remain unchecked pending execution; isolated migration execution is also pending.
