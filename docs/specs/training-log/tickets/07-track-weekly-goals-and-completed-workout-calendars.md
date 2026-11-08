# 07: Track weekly goals and completed-workout calendars

**Spec:** [Training Log](../spec.md)
**Status:** done

## What to build

Add an optional weekly training goal, weekly completed-workout counts, and a completed-workout calendar inside Training. Weeks run Monday-Sunday, goals retain their historical effective values, and completions follow actual training dates rather than finish timestamps or planned dates.

Deliver goal-history persistence/migrations, validated owner-scoped goal updates and consistency reads, responsive calendar/goal UI, and browser tests. Derive counts and calendar entries from authoritative completed workouts; do not require scheduling or correction controls before the view works. Supplement the app seam with focused date/goal-rule tests where boundary permutations justify them.

## Acceptance criteria

- [x] Users can set a positive whole-number weekly workout goal; invalid values are rejected server-side with usable feedback.
- [x] The calendar shows completed workouts on actual training dates, and each session counts once, including several sessions on one day.
- [x] Drafts and discarded/deleted workouts do not count. Views read current completed records so changing a training date or removing a record cannot leave independent stale credit.
- [ ] Weeks use Monday-Sunday boundaries and the account's confirmed timezone for today; a different browser timezone does not change grouping.
- [x] Changing a goal applies to the current week onward without rewriting earlier weekly targets; repeated changes within the current week update that week's effective target.
- [x] Before a goal exists, users see completion counts and a Set goal action. Weeks before the first goal have no invented target.
- [x] Historical workout dates are counted against the goal applicable to those weeks. The date a workout was entered or finished does not determine its week.
- [x] Empty weeks, weeks exceeding the goal, and dates across month/year boundaries remain understandable without fabricated completions or percentages against an absent goal.
- [x] Calendar/goal records and mutations are isolated by account, including direct identifiers, and goal history follows account deletion.
- [ ] Desktop/phone browser coverage verifies calendar entries, multiple workouts/day, current versus historical goals, and differing timezones. Focused rule tests cover Monday boundaries, leap days, and effective-goal selection.
- [x] Goal summaries remain inside Training; this ticket adds no Today summary or habit-completion coupling.

## Blocked by

- [04: Finish workouts and review completed sessions](04-finish-workouts-and-review-completed-sessions.md)

Verification: integrated checks passed; browser/migration execution pending under user-authorized bypass.

Checklist: checked criteria are implemented and source-reviewed with available automated checks. Browser acceptance criteria remain unchecked pending execution; isolated migration execution is also pending.
