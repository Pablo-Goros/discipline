# 11: Show today's scheduled workouts on Today

**Spec:** [Training Log](../spec.md)
**Status:** done

## What to build

Extend Today with a compact, account-local list of workouts scheduled for today, using the schedule's effective date after moves. Show occurrence status and Start, Resume, or View actions as appropriate, reusing the linked workout lifecycle rather than creating a second completion flow.

Deliver owner-scoped Today reads, responsive presentation and existing action integration, refresh/revalidation behavior, and browser coverage. Keep weekly goals, broad histories, unscheduled workouts, and drafts belonging to other scheduled dates inside Training. No new independent Today-specific training storage is needed.

## Acceptance criteria

- [ ] Today lists only occurrences whose current scheduled date is today in the confirmed account timezone, even when the browser uses another timezone.
- [x] Eligible planned occurrences offer Start, linked drafts offer Resume, and fulfilled occurrences offer View. These actions use the existing routine/occurrence/workout identities and single-draft rules.
- [x] Skipped occurrences are identifiable as skipped and cannot be started while skipped. Completed occurrences are not offered another Start action.
- [x] Moving an occurrence into today makes it appear once; moving it away removes it from today's list. Skips, archive changes, and fulfillment refresh the displayed state.
- [x] A linked workout performed on a different training date remains represented according to its scheduled occurrence on Today, while its actual completion date remains visible in Training.
- [x] Unscheduled sessions and drafts scheduled for another date are not promoted onto Today; their resume controls remain accessible in Training.
- [x] Weekly goal summaries, completion calendars, exercise histories, charts, and training progress filters are not added to Today.
- [x] Start/Resume/View actions and background refresh preserve other Today habit/task/Weight behavior; completing a workout does not mutate habit completion.
- [x] All Today training reads and actions are owner-scoped, and normal focus/visibility refresh exposes changes saved on another device without an offline/realtime subsystem.
- [ ] Desktop/phone browser tests cover today's planned/draft/completed/skipped states, moves into/out of today, unrelated drafts, differing browser timezones, and a second-device refresh.

## Blocked by

- [10: Perform and fulfill scheduled workouts](10-perform-and-fulfill-scheduled-workouts.md)

Verification: integrated checks and production build passed; browser/migration execution pending under user-authorized bypass.

Checklist: checked criteria are implemented and source-reviewed with available automated checks. Browser acceptance criteria remain unchecked pending execution; isolated migration execution is also pending.
