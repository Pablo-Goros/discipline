# Training Log feature plan

Status: Superseded by the [Training Log feature specification](specs/training-log/spec.md). Retained as planning history; use the specification for current scope and testing decisions.

## Purpose and scope

Add strength-training routine planning, workout recording, weekly consistency goals, and date-only scheduling to Discipline. Support logging during training or retrospectively from PC or phone.

The initial version includes workout history and each exercise's recorded sets. Charts, metric selectors such as highest weight or longest time, and progress filters are deferred. This interprets the decision to exclude the functionality discussed in interview question 24; confirm this interpretation in the final review.

Canonical language is recorded in [GLOSSARY.md](../GLOSSARY.md).

## Agreed behavior

### Exercises and routines

- Users manually name exercises; there is no supplied exercise library. Previously created exercises can be selected for reuse across routines, keeping one history per exercise.
- Different exercise variants are separate exercises. Similar names are not automatically merged.
- An exercise measures either repetitions or duration in seconds. This choice is permanent from creation, even before any sets exist. Switching measurement requires a new exercise.
- Weight is optional, in kilograms; absent weight means 0 kg, including bodyweight exercises.
- Renaming an exercise preserves its identity and recorded history.
- A routine is a named, reusable, ordered list of exercises. It prescribes no set counts, reps, durations, or weights.
- Every workout starts from an existing routine. Blank workouts are excluded.
- A workout's exercises and order are fixed. Users may add, edit, and remove recorded sets, or leave exercises unlogged, but cannot add, remove, or reorder its exercises.
- The routine editor is locked while that routine has an unfinished workout. Editing another routine remains possible.
- Routine edits apply to future workouts. Existing workouts retain their original exercise list and order.
- Archiving a routine preserves historical records and stops its upcoming schedule. The same unfinished-workout lock applies to archiving.

### Recording and completing workouts

- Start from a scheduled occurrence or choose a routine directly in Training.
- Default the training date to today in the account's confirmed timezone; allow selecting a past date. Future dates are reserved for scheduling.
- Display the exercise's previous completed-workout results as reference. Reference results do not count as newly recorded sets.
- Record each set's weight and either reps or seconds, according to the exercise's fixed measurement.
- Save as the user logs, with visible saving, saved, and failure states.
- Allow one unfinished workout per account, resumable from either device. An existing draft must be resumed, finished, or discarded before starting another.
- Finish workout requires at least one valid recorded set anywhere in the workout. Completing every exercise is optional.
- Only explicitly finished workouts count toward weekly goals or appear as completed calendar entries. Drafts do not count.
- Discarding a draft gives no consistency credit.
- Allow correcting a finished workout's date and sets. It must retain at least one valid set to stay completed.
- Allow deleting a finished workout, removing its calendar entry and weekly credit. Recalculate exercise history from the remaining completed workouts.
- Multiple workouts may be completed on the same date; each counts once.

### Scheduling

- Scheduling is optional and date-only, with no exact times.
- Assign routines to recurring weekdays. The same routine can repeat on several weekdays.
- Permit different routines on the same date, consistent with multiple daily workouts and the single-draft rule.
- Individual occurrences can be moved or skipped without changing the recurring schedule.
- A missed occurrence stays on its original date until explicitly moved; it does not roll forward automatically.
- A workout can retain its link to a scheduled occurrence while recording a different actual training date. Weekly credit and completed calendar entries follow the training date.
- A scheduled occurrence is fulfilled once, regardless of its workout's training date.
- Preserve past occurrence history when schedules are changed or a routine is archived.

### Weekly consistency and review

- Weeks run Monday-Sunday in the account's confirmed timezone.
- Users set a weekly goal expressed as a number of completed workouts.
- Goal changes apply to the current week onward. Earlier weeks retain their previous goals.
- Show completed workouts on a calendar and weekly completed count against the applicable goal.
- Provide chronological workout history and per-exercise recorded-set history, including actual dates, reps or seconds, and associated weights.
- Keep training consistency separate from habit completions.

### Navigation and Today

- Add Training to desktop and mobile navigation.
- Training contains routines, scheduling, weekly goal progress, the completion calendar, workout history, exercise history, and the unfinished-workout entry point.
- Today shows only workouts scheduled for today, with status and the appropriate Start, Resume, or View action.
- An unfinished workout for another date remains accessible inside Training. Weekly goal summaries and broader progress views stay inside Training.

## Proposed engineering defaults for review

These details make the agreed behavior implementable; they are proposals rather than additional interview answers.

- A routine needs a name and at least one exercise before a workout can start. An exercise needs a nonblank name and one measurement choice.
- Reps and seconds are positive whole numbers. Weight is nonnegative and accepts up to two decimal places; blank normalizes to zero. An incomplete or invalid row cannot satisfy Finish workout.
- Actual training dates must be real calendar dates, not merely strings matching YYYY-MM-DD. Use the account's existing timezone boundary and SQL DATE conventions.
- Keep new actual set values blank until entered. Show prior results separately rather than silently recording them again.
- Weekly goals are optional positive whole numbers. Before a goal is set, show completion counts and a Set goal action. Weeks before the first configured goal have no invented target.
- Recurring schedules begin when configured and do not invent past planned workouts. Recurrence edits affect unstarted occurrences from today onward; preserve past, skipped, and fulfilled records and existing moved-occurrence exceptions.
- Identify a recurring occurrence by its original occurrence date, retaining that identity after a move. A move that conflicts with an existing occurrence of the same routine requires the user to choose another date.
- Make the scheduled-occurrence link explicit when starting from the schedule. When recording directly from a routine, offer an eligible occurrence to link rather than silently matching by name or date. Linking is optional.
- Deleting a linked completed workout releases that occurrence; its resulting status follows its scheduled date. Discarding a linked draft similarly leaves the occurrence unfulfilled.
- Record historical routine/exercise labels and order with the workout, while retaining stable exercise identity for history lookup. Renames affect current exercise selection without rewriting recorded session labels.
- Save draft mutations with revisions. An outdated device must refresh and reconcile rather than overwrite newer saved work. Keep unsaved values visible on failure; do not report Saved or finish a workout before its pending changes are persisted.
- Reuse the existing focus/visibility refresh behavior. Full offline logging, offline queues, realtime collaboration, and automatic conflict merging remain outside this feature.

## Data and application boundaries

Follow the current repository's authenticated, owner-scoped implementation. AGENTS.md still describes a single-user MVP, but existing sessions, schema, and project requirements already implement isolated accounts. Preserve that implementation without changing authentication.

Proposed records:

| Concept                                   | Responsibility                                                                                           |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Exercise                                  | Owner, stable identity, editable name, immutable reps/seconds measurement                                |
| Routine / routine exercise                | Owner, name, archive state, ordered exercise references                                                  |
| Workout / workout exercise                | Owner, routine reference, training date, draft/completed state, revision, fixed ordered session snapshot |
| Workout set                               | Ordered actual set values associated with a particular workout exercise                                  |
| Recurring schedule / scheduled occurrence | Effective weekday rules, dated occurrences, individual moves/skips, optional unique workout fulfillment  |
| Weekly goal history                       | Goal values effective from a particular Monday, preserving previous weeks                                |

Use Prisma migrations and reviewed SQL constraints for durable uniqueness and value checks. In particular, enforce one draft per account, one fulfillment per occurrence, valid set measurements, and owner-consistent relationships. Serialize routine edits versus workout creation so the unfinished-workout lock also holds across devices. Finish, deletion, goal changes, and schedule mutations must be atomic where they affect several records.

The precise recurrence storage layout can be chosen during implementation. It must preserve old rules/occurrences, avoid generating duplicate occurrences, and support exceptions without rewriting history.

Implementation seams:

- Add `/training` and protected editor/detail routes beneath `src/app/(protected)/training/`.
- Add interactive training components under `src/components/training/`, using existing design tokens, controls, and dialog patterns.
- Extend `src/components/navigation/app-shell.tsx` and the scheduled-workout section of `src/app/(protected)/home/page.tsx`.
- Add owner-scoped server actions in `src/app/actions/training.ts`, deriving the account from `requireOnboardedUser()` rather than client input.
- Keep pure eligibility, date, recurrence, and goal calculations in `src/lib/training.ts`; follow the existing Zod validation conventions.
- Use `src/lib/timezone.ts` for account-local today and date-only conversions.
- Extend `prisma/schema.prisma` and checked-in migrations, including account-deletion cascades.
- Revalidate Training and Today after relevant mutations. Reuse the existing server-action architecture rather than introducing another API or client state framework for this feature.

No ADR is proposed: the decisions so far do not establish a surprising, costly-to-reverse architectural trade-off that needs a separate record.

## Delivery sequence

1. Add the schema, migrations, validation, owner boundaries, and pure training rules. Establish meaningful database/action tests for concurrency and integrity.
2. Build manual exercise creation/reuse and routine editing/archiving, including immutable measurement and unfinished-workout locks.
3. Build routine-based workout logging, autosave/resume, previous-results reference, completion, retrospective entry, corrections, and deletion.
4. Add weekly goal history, completion calendar, and workout/per-exercise set histories.
5. Add recurring weekday schedules, move/skip exceptions, actual-date fulfillment, navigation, and the minimal Today section.
6. Verify desktop, phone, two-device synchronization, failure recovery, and all relevant repository checks.

## Acceptance and verification

- Create a reps-based exercise and a seconds-based exercise manually, reuse them across routines, and confirm there are no target fields or preset library requirements.
- Rename an exercise without losing its history; reject any attempt to change its measurement, including before its first recorded set.
- Start a routine and verify that exercise order and membership are fixed while actual sets remain editable. Reject routine edits from another device while its draft exists.
- Record weighted, zero-weight, reps, and timed sets. Reject invalid values and impossible or future training dates.
- Log during training and retrospectively; finish a partial workout with one valid set. Reject empty completion and a second concurrent draft.
- Save on one device and resume on another. Verify stale edits do not overwrite saved data and failures retain visible unsaved input.
- Correct or delete completed workouts and confirm calendar entries, weekly counts, and exercise histories update consistently.
- Verify Monday-Sunday boundaries, multiple workouts on one day, historical dates, goal changes, and weeks without configured goals.
- Schedule recurring weekdays, move and skip individual occurrences, leave missed occurrences in place, and fulfill each occurrence at most once using its actual training date.
- Change schedules and archive routines without erasing previous workout/occurrence history.
- Verify Today displays only its scheduled workouts and Training exposes drafts from other dates.
- Verify every read and mutation is account-isolated, including foreign IDs and nested references. Verify account deletion removes all owned training data.
- Add desktop and Pixel 7 Playwright coverage. The repository currently lacks an authenticated E2E/action-database harness, so provision isolated test accounts/data as part of implementation rather than treating existing landing-page tests as feature coverage.
- Run `pnpm db:generate`, migration validation on an isolated test database, `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, and `pnpm test:e2e` during implementation. This planning change requires document review only.

## Final confirmation

Confirm the behavior above and the proposed defaults before implementation. In particular, confirm that deferring the functionality from question 24 removes charts and filters while retaining chronological workout and exercise set histories.
