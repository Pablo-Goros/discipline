## Problem Statement

Discipline currently brings habits, tasks, and body-weight records together, but provides no strength-training workflow. A person training from PC and phone cannot use it to organize repeatable routines, record the sets actually performed, or review training consistency in one place.

The user needs a simple record of their own exercises and activity rather than prescribed targets or a supplied exercise catalog. Training may be recorded during a workout or entered afterward. Planned dates can differ from actual training dates, and partial workouts still need to count when explicitly finished. Routine changes and corrections must preserve trustworthy history.

## Solution

Add Training Log as a dedicated Training area with manually named exercises, reusable routines, fixed routine-based workouts, automatic draft saving, optional recurring weekday schedules, weekly training goals, and a calendar of completed workouts.

An exercise is permanently measured in repetitions or, for a static exercise, seconds. Each recorded set has that measurement and an optional weight in kilograms. Routines specify only exercises and their order, without target sets, repetitions, durations, or weights. A workout follows a fixed routine and counts only after the user explicitly finishes it with at least one recorded set.

Support reviewing chronological workouts and each exercise's actual recorded sets. Defer charts, metric rankings, selectors such as highest weight or longest time, and progress filters. Today shows only workouts scheduled for today; broader training information remains in Training.

Use the vocabulary in the [domain glossary](../../../GLOSSARY.md). The following sections consolidate the interview and make the engineering defaults explicit.

## User Stories

1. As a person using Discipline, I want a dedicated Training navigation entry on PC and phone, so that I can reach my training information from either device.
2. As a person planning training, I want to create exercises by typing their names, so that my routines use the movements I actually perform.
3. As a person planning training, I want to select exercises I previously created, so that I do not have to retype them for every routine.
4. As a person reviewing training, I want the same exercise to retain one identity across routines, so that its recorded history stays together.
5. As a person using exercise variants, I want to create separate exercises for different variants, so that unrelated performances are not combined.
6. As a person creating an exercise, I want to choose repetitions or seconds as its permanent measurement, so that its recorded sets remain comparable.
7. As a person performing static exercises, I want to record hold durations in seconds, so that I can log exercises that are not measured in repetitions.
8. As a person correcting an exercise name, I want renaming to preserve the exercise's identity, so that a spelling correction does not split its history.
9. As a person changing how an exercise is measured, I want to create a new exercise rather than change its measurement, so that old records keep their meaning.
10. As a person planning training, I want to create named routines with ordered exercises, so that I can organize repeatable workouts.
11. As a person planning training, I want to add, remove, and reorder exercises in the routine editor between workouts, so that future sessions can follow an updated routine.
12. As a person who only wants to log actual performance, I want routines without prescribed sets, repetitions, durations, or weights, so that planning does not require targets I do not use.
13. As a person reviewing past workouts, I want routine edits to leave existing workout exercise lists and order intact, so that history reflects the routine used at the time.
14. As a person retiring a routine, I want to archive it while retaining its history, so that old training remains reviewable.
15. As a person retiring a scheduled routine, I want its upcoming schedule to stop, so that I am not prompted to perform a routine I no longer use.
16. As a person starting training, I want to start a workout from an existing routine, so that I can immediately see its ordered exercises.
17. As a person following a schedule, I want to start a workout from its scheduled occurrence, so that the performed session stays linked to the plan.
18. As a person training outside the schedule, I want to choose a routine directly in Training, so that scheduling remains optional.
19. As a person following a routine, I want the workout's exercises and order to remain fixed, so that a session follows a known routine.
20. As a person with an unfinished workout, I want edits to its routine to be blocked on every device, so that another device cannot change the routine during the session.
21. As a person logging a workout, I want to see an exercise's previous completed-workout results, so that I can refer to what I last recorded.
22. As a person logging a workout, I want previous results to remain separate from new set entries, so that reference values are not mistaken for work I performed today.
23. As a person performing a repetitions-based exercise, I want to record actual repetitions for each set, so that my history captures what I did.
24. As a person performing a static exercise, I want to record actual seconds for each set, so that my history captures how long I held it.
25. As a person using external weight, I want to record kilograms for each set, so that changes in load are visible in my records.
26. As a person doing bodyweight exercises, I want to leave weight blank or enter zero, so that I can log sets without external weight.
27. As a person logging actual performance, I want to add, edit, and remove set entries, so that I can record the number of sets I actually performed and correct mistakes.
28. As a person logging during training, I want my workout draft to save automatically, so that I can focus on training instead of repeatedly saving a form.
29. As a person logging during training, I want visible saving, saved, and failure states, so that I know whether my entries reached the server.
30. As a person experiencing a save failure, I want my unsaved values to remain visible, so that I can retry without re-entering my work.
31. As a person switching devices, I want to resume the same saved workout draft, so that I can move between PC and phone.
32. As a person with an existing workout draft, I want to be directed to resume, finish, or discard it before starting another, so that my active session remains unambiguous.
33. As a person using two devices, I want outdated edits to be rejected with a recovery path, so that an old screen does not silently replace newer saved work.
34. As a person who could not finish a routine, I want to leave some exercises unlogged, so that the workout reflects a partial session accurately.
35. As a person ending a session, I want an explicit Finish workout action requiring at least one valid recorded set, so that completion reflects a deliberate action with actual training recorded.
36. As a person tracking consistency, I want partial workouts that I explicitly finish to count, so that useful training is recognized even when the full routine was not performed.
37. As a person abandoning a draft, I want to discard it without earning completion credit, so that consistency stays trustworthy.
38. As a person logging after training, I want to select a past training date, so that I can enter a workout when I have time.
39. As a person correcting a past workout, I want to edit its recorded sets and training date, so that errors do not remain in my history.
40. As a person removing an incorrect workout, I want to delete it and remove its completion credit, so that my calendar and weekly totals remain accurate.
41. As a person training more than once in a day, I want each completed workout to count once, so that separate sessions are not collapsed into one completion.
42. As a person reviewing training, I want a chronological workout history with its recorded sets, so that I can inspect what I actually performed.
43. As a person reviewing an exercise, I want its recorded sets from completed workouts across routines, so that I can compare dates, weights, repetitions, or seconds directly.
44. As a person planning a regular week, I want to assign routines to recurring weekdays, so that I can see which workouts I intend to perform.
45. As a person repeating a routine, I want to schedule it on several weekdays, so that my plan can reflect repeated sessions.
46. As a person planning more than one routine on a day, I want date-only scheduling without exact times, so that I can plan flexibly.
47. As a person changing a particular plan, I want to move one scheduled occurrence, so that the recurring weekday schedule stays intact.
48. As a person taking a planned break, I want to skip one scheduled occurrence, so that it is distinguished from a workout I simply missed.
49. As a person who misses a scheduled workout, I want it to remain on its original date until I move it, so that the plan does not rearrange itself unexpectedly.
50. As a person training on a different day than planned, I want a workout linked to its original scheduled occurrence while recording the actual training date, so that planning and activity remain distinct.
51. As a person tracking consistency, I want weekly credit to follow the training date, so that a late workout counts in the week I actually trained.
52. As a person reviewing a schedule, I want one occurrence to be fulfilled by at most one workout, so that retries or multiple devices cannot double-count the same plan.
53. As a person changing recurring schedules, I want earlier occurrences and recorded workouts preserved, so that adjusting future plans does not rewrite the past.
54. As a person setting a consistency goal, I want to choose a number of completed workouts per week, so that I can track a practical training commitment.
55. As a person reviewing consistency, I want weeks to run Monday through Sunday, so that the goal has a predictable calendar boundary.
56. As a person changing my weekly goal, I want the change to apply to the current week onward while preserving earlier goals, so that old weeks retain their original context.
57. As a person reviewing consistency, I want a calendar of completed workouts and completed counts against the applicable weekly goal, so that I can see when I trained and how often.
58. As a person without a configured goal, I want to see completed counts and a way to set a goal, so that I can begin recording before deciding on a target.
59. As a person checking Today, I want only workouts scheduled for today with their status and Start, Resume, or View actions, so that daily information stays focused.
60. As a person with a draft from another date, I want to find it inside Training, so that it remains accessible without expanding Today's scope.
61. As a person tracking both habits and training, I want Training's completion accounting to remain separate from habit completions, so that each record keeps its own meaning.
62. As a person accessing Discipline in different browser timezones, I want dates and week boundaries to use my confirmed account timezone, so that device location does not change my training calendar.
63. As a person trusting Discipline with personal records, I want all training data isolated to my account, so that another signed-in account cannot read or change it.
64. As a person deleting my account, I want its training records removed with it, so that training data follows the existing account lifecycle.

## Acceptance Criteria

1. Training is reachable through desktop and mobile navigation and supports routine planning, scheduling, workout logging, history, weekly goals, and a completed-workout calendar.
2. A user can manually create an exercise with a nonblank name and a repetitions-or-seconds measurement, then reuse the same exercise across routines. No supplied library or automatic merging of similar names is required.
3. Renaming an exercise preserves its identity and history. Its measurement cannot change, including before any sets have been recorded; a different measurement requires a new exercise.
4. A user can create and edit a named routine containing ordered exercises without specifying target sets, repetitions, seconds, or weights. A routine needs at least one exercise before a workout can start.
5. Every workout starts from an existing routine. Its exercise membership and order are fixed, including when correcting a completed workout. Set entries remain editable.
6. While a routine has an unfinished workout, attempts to edit or archive that routine fail without changing it, including attempts from another device. Other routines remain editable.
7. Editing a routine affects future workouts while existing workouts retain their recorded exercise membership and order. Archiving preserves history, prevents new workouts from that routine, and stops upcoming scheduled occurrences without erasing earlier occurrences.
8. Each set records positive whole-number repetitions or seconds matching its exercise measurement. Weight is nonnegative kilograms with at most two decimal places; blank and explicit zero are equivalent. Invalid or incomplete input cannot count as a valid set.
9. An exercise's previous completed-workout results are available as reference during logging. New set values begin blank, and displaying reference results does not add recorded sets.
10. Valid workout changes save automatically with visible saving, saved, and failure states. After a failure, unsaved values remain available for retry and are not represented as saved.
11. Only one workout draft can exist per account, including when two devices start simultaneously. Starting another directs the user to resolve the existing draft; separate accounts are unaffected.
12. Saved drafts can be resumed from PC or phone after normal synchronization. An outdated device cannot silently overwrite newer persisted changes, and delayed save responses cannot revert a finished or deleted workout.
13. Finish workout succeeds only after all pending edits are reconciled and at least one valid recorded set exists. Exercises may remain unlogged; a deliberately finished partial workout counts once.
14. Drafts and discarded drafts do not earn completion credit or appear as completed calendar entries. Repeating a finish request does not create duplicate credit.
15. Workouts default to the account-local current date and can be logged retrospectively. Impossible calendar dates and training dates later than the account-local current date are rejected. Future scheduled dates remain allowed.
16. A finished workout's date and sets can be corrected, but a correction cannot leave it completed without a valid set. Changing its training date moves its calendar entry and weekly credit to the corrected date's week.
17. Deleting a completed workout removes it from workout and exercise histories, the completion calendar, and weekly counts. Multiple completed workouts on one date each count once.
18. Completed workout history shows training dates and actual sets. Per-exercise history includes the same exercise across routines, showing repetitions or seconds with the associated weights. Drafts and deleted workouts are excluded from these completed-performance histories.
19. Users can configure optional recurring weekday schedules without times. A routine can repeat on multiple weekdays, and different routines can occur on the same date without bypassing the single-draft limit.
20. One occurrence can be moved or skipped independently of its recurring schedule. A missed occurrence remains on its original date without automatic roll-forward. A move retains the occurrence's identity and rejects a collision with another occurrence of the same routine on the destination date.
21. New recurring schedules begin when configured rather than inventing past plans. Schedule changes affect unstarted occurrences from today onward while preserving prior, skipped, fulfilled, and individually moved occurrences.
22. Starting from a scheduled occurrence establishes its workout link. A linked workout can have a different training date. Each occurrence has at most one linked workout, and its completed fulfillment and weekly credit cannot be duplicated by concurrent requests.
23. Starting directly from a routine can remain unscheduled or explicitly link an eligible occurrence; matching is not silently inferred from names or dates. Discarding a linked draft or deleting its completed workout releases the occurrence, whose resulting status follows its scheduled date.
24. The completed-workout calendar and weekly counts use training dates, including when a scheduled date falls in a different week. They use the account's confirmed timezone for today and Monday-Sunday boundaries rather than the browser's timezone.
25. A user can configure a positive whole-number weekly training goal. Changing it applies to the current week onward, leaving prior weeks' targets intact. Retrospective workout corrections recalculate counts against the goal applicable to each affected week.
26. Without a configured goal, completed counts remain visible with a Set goal action. Weeks before the first configured goal have no invented target.
27. Today lists only workouts whose scheduled date, after any move, is today, with their status and an appropriate Start, Resume, or View action. Skipped occurrences are identified as skipped and cannot be started while skipped. Workouts moved away from today do not remain in its scheduled list.
28. Unscheduled workouts, drafts scheduled for another date, weekly goal summaries, and broader histories are available in Training rather than added to Today. Completing a workout does not create or change a habit completion.
29. Reads and mutations require the existing signed-in, onboarded account boundary. Supplying another account's exercise, routine, workout, or occurrence identifier cannot expose data, change records, or establish cross-account references. Deleting an account also removes its owned training records.
30. Critical flows work at desktop and phone sizes using the existing design system, labeled controls, keyboard access, and readable validation/save feedback. Creating and logging workouts does not require a desktop-only interaction.
31. No initial Training UI offers charts, metric rankings or selectors, progress/date-range filters, prescribed performance targets, or a supplied exercise library.

## Implementation Decisions

1. **Existing application architecture.** Extend the current Next.js application and its existing authenticated owner boundary. Server Components provide reads; validated server actions perform mutations through Prisma and Supabase-managed PostgreSQL. Preserve the current request/response synchronization pattern and focus/visibility refresh. No new API service, ORM, or global state framework is needed.
2. **Logical module boundaries.** Add cohesive Training capabilities for exercise/routine management, workout lifecycle, scheduling, and consistency/history. Extend the shared navigation and Today composition. Reuse existing session, date/timezone, validation, database, and UI primitives. These are implementation responsibilities, not separate public APIs or mandatory separate test harnesses.
3. **Persistent concepts.** Persist exercises with stable identity and immutable measurement; routines with ordered exercise references and archive state; workouts with routine identity, training date, draft/completed state, revision, and ordered exercise snapshots; ordered actual sets; recurring schedule rules with dated occurrence identity and exceptions; and weekly goal history effective from a Monday. Every owned record participates in the existing account boundary and deletion lifecycle.
4. **Historical identity.** A workout retains the routine/exercise labels and order recorded for that session alongside stable exercise identity. Exercise renaming changes current selection labels without rewriting historical session labels or fragmenting per-exercise history. Current exercise identity remains available when reviewing those old records.
5. **Mutation contracts.** Exercise operations accept a name and, only at creation, a measurement. Routine operations manage the name, ordered exercise references, and archive state. Workout operations start/resume a routine-based draft, save date/set edits, finish, discard, correct, or delete it. Scheduling operations assign weekdays and move/skip individual occurrences. Goal operations set the current week's target onward. Owners are always derived server-side; all foreign references are ownership-checked.
6. **Persistence results.** Workout-save requests carry the workout identity, expected revision, and intended changes. Success returns the persisted revision/state; invalid input, stale revisions, and save failures are distinguishable to the UI. Serialize saves from one client and reject outdated revisions across devices. This is an internal application contract, not a new external API.
7. **Transactional integrity.** Enforce one draft per account, one linked workout per occurrence, valid set values/measurement, and owner-consistent relationships durably. Coordinate starting a workout with routine edit/archive locks so concurrent requests cannot violate fixed-routine behavior. Finishing requires valid persisted sets and must be safe to retry. Corrections, deletions, schedule exceptions, and goal changes must not leave partially applied state. Terminal workout states reject obsolete autosaves.
8. **Date semantics.** Use date-only values for training dates, scheduled dates, and effective goal weeks. Determine today from the confirmed account IANA timezone, following existing SQL DATE conventions. Validate real calendar dates rather than only their string shape. Recording dates remain distinct from save/finish timestamps; a draft resumed later retains its selected training date until explicitly corrected.
9. **Value defaults.** Repetitions and seconds are positive integers; weight is optional nonnegative kilograms with at most two decimal places and a canonical zero for absence. Weekly training goals are optional positive integers. Empty names and routines without exercises cannot produce a startable workout. Reference performance values are never implicitly copied into actual records.
10. **Scheduling representation.** Preserve effective recurring rules and occurrence exceptions rather than rewriting historical plans. Occurrence identity survives moves and remains distinct from the actual training date. Exact physical tables and recurrence expansion strategy may be selected during implementation, provided the observable preservation and uniqueness requirements hold. Archiving stops unstarted current/upcoming occurrences while retaining their historical context and previous fulfillment.
11. **Navigation and interactions.** Provide a protected Training route and editor/history/detail views as needed. Include a clearly visible draft-resume entry inside Training. Today exposes only its scheduled occurrences, with actions reflecting their actual state. A second-workout attempt directs the user to the existing draft rather than creating an additional one.
12. **Database evolution.** Introduce checked-in Prisma migrations with reviewed SQL constraints where the schema alone cannot express required integrity. Use the existing development/deployment migration workflow and account-deletion cascades. Migration verification uses isolated databases, without resetting production data.
13. **Scope provenance.** The latest conversation decision defers the proposed charts and progress selectors/filters. Raw chronological workout and exercise set histories remain the initial review mechanism. More advanced analytics must not re-enter the feature through implementation defaults.
14. **ADR position.** No relevant ADR currently exists, and this feature does not introduce a separately justified, surprising architectural trade-off requiring a new one. The [glossary](../../../GLOSSARY.md) remains the vocabulary reference; this document is the consolidated feature specification.

## Testing Decisions

1. **Confirmed primary seam: the running application.** The user confirmed browser workflows as the main testing seam. Extend the existing Playwright setup to exercise authenticated Training behavior through the running application backed by a real isolated PostgreSQL database. Use desktop and phone viewports, plus multiple browser contexts for the same account and separate accounts. Avoid introducing a separate mocked service or direct-action test architecture as the default.
2. **Observable behavior defines a good test.** Assert the user's visible records, permitted/blocked actions, save/retry feedback, preserved values, calendar dates, and weekly counts. Assert that an operation leaves the application in the promised state after reload or a second-device read. Do not assert private helper call sequences, generated ORM queries, table layouts, CSS class choices, or component internals.
3. **Training capabilities covered at that seam.** Cover manual exercise identity/measurement, routine lifecycle and locking, live/retrospective workout logging, autosave/resume, completion/correction/deletion, schedules and exceptions, actual-date fulfillment, historical goals, calendars, and chronological histories. Cover navigation, Today's limited scope, habit independence, account isolation, and account-deletion behavior through the same app boundary.
4. **Prior art and required fixture work.** Existing Playwright tests already run desktop Chromium and a Pixel 7 profile but currently cover only the public sign-in page. Add isolated account/session fixtures and deterministic test data setup/cleanup for authenticated scenarios; do not depend on interactive Google login. Fixtures must not add a production authentication bypass. Database access for fixture preparation does not replace asserting behavior through the running app.
5. **Concurrency and recovery.** Use two contexts to attempt simultaneous starts, stale draft saves, and routine edits while a draft exists. Verify one draft, rejection of stale edits, and preserved routine structure. Exercise save failures/retries, duplicated finish submissions, and delayed requests after finish/deletion. Assert visible outcomes and data retained after reload rather than prescribing an internal locking implementation.
6. **Focused rule seam only when useful.** Reuse the existing Vitest pattern for pure date/timezone, habit eligibility, daily-plan limits, and Weight calculations. Add focused tests of Training's public rule functions for calendar validity, Monday-Sunday grouping, goal effective weeks, recurrence boundaries, and move/skip exceptions where exhaustive browser permutations would be slow or obscure the rule. Avoid duplicating every browser case at a lower level or exporting private helpers only for tests.
7. **Deterministic calendar cases.** Control the notion of today without changing production date semantics. Include Sunday/Monday boundaries, month/year changes, leap days, browser/account timezone differences, actual dates in a different week from scheduled dates, and retrospective edits across a goal change. Use meaningful empty histories and weeks with no configured goal.
8. **Isolation and deployment checks.** Apply migrations to the isolated test database before app tests. Check attempts to use another account's identifiers at the running app boundary as well as ordinary navigation. Confirm account deletion removes training access and owned data through the existing account lifecycle. Run the repository's formatting, lint, typecheck, unit, build, migration, and desktop/mobile E2E checks during implementation.
9. **Component tests are selective.** Existing Testing Library dialog and habit-field tests provide prior art for keyboard/form feedback. Add a component test only when an important interaction or failure state cannot be covered clearly at the app seam; do not mirror every Training component's rendering.
10. **Specification-only validation.** This change creates documents, not application behavior. Validate formatting, required sections, numbered lists, glossary usage, local links, and scope consistency now. Feature tests are implemented with the feature rather than claimed as passing in this specification change.

## Out of Scope

- Prescribed or suggested set counts, repetitions, durations, and weights; automatic performance progression; multiweek programs and phases.
- Supplied exercise libraries, automatic exercise-name merging, exercise-import services, and migrations between repetitions and seconds.
- Blank/ad hoc workouts and adding, removing, or reordering exercises inside a workout; multiple simultaneous workout drafts.
- Charts, highest-weight/longest-time selectors, best-repetition rankings, personal-record analytics, estimated one-repetition maxima, and progress/date-range filters. Raw recorded-set histories remain in scope.
- Running, cycling, martial arts, distance-based logging, and other non-strength activity models; pounds and assistance-specific weight semantics.
- Exact workout times, reminders, calendar integrations, automatic missed-workout roll-forward, rest timers, and automatic habit completion.
- Training goal summaries or unrelated drafts on Today; Today remains limited to its scheduled workouts.
- Native clients, offline workout queues, full offline support, realtime collaboration, and automatic conflict merging.
- Authentication redesign, new identity providers, a second backend service, a new database host, and unrelated refactors of existing habit/task/Weight behavior.

## Further Notes

- This specification consolidates the conversation and supersedes the earlier [Training Log planning draft](../../training_log_plan.md). It preserves the user's final decisions where earlier proposals differ: no routine targets, manually entered exercises, fixed routine-based workouts, permanently fixed exercise measurement, date-only scheduling, minimal Today content, and deferred analytics controls.
- The browser-workflow testing seam was explicitly confirmed by the user during specification synthesis. No further feature interview is required to produce this document.
- Engineering defaults such as decimal precision, initial goal behavior, explicit occurrence linking, historical label snapshots, and stale-write recovery are documented above so they are reviewable rather than implicit. They support the agreed behavior and are not claims of additional interview answers.
- The existing application already implements Google sign-in and account-isolated data despite older single-user language in repository guidance. This feature follows that existing account boundary without expanding authentication scope.
- Scheduling representation, UI composition, and lock mechanics remain implementation choices constrained by the observable acceptance criteria. They do not require new domain terminology or a separate ADR by default.
- This document specifies the feature; it does not implement it, deploy migrations, or authorize publishing changes.
