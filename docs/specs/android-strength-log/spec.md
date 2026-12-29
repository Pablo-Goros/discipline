# Discipline Android first release

See the [project plan](../../project.md), [architecture](../../architecture.md), and [glossary](../../../GLOSSARY.md) for scope, storage, and language. The [interaction and visual design](ux.md) applies to every screen in this spec. The [implementation tickets](tickets/README.md) define the build order and acceptance checks.

## Workout records

A workout records the date performed, an ordered exercise list, and each exercise’s ordered sets. Completed workouts and an in-progress workout use the same records. The set history is available by stable exercise identity across workouts. A routine seeds a copy of its ordered exercise list into a workout. Later changes to the routine’s name or exercise list apply to future starts. A finished workout belongs in training history even after its routine stops recurring.

The app writes a set when the lifter logs it. After the app closes or its process is killed, any committed set remains available when the workout is resumed. Finishing a scheduled workout saves its completion and its link to the occurrence together. Historical entry and correction use the same set data and validation, and history and progress derive from the updated records.

Only one live workout can be in progress. If the lifter tries to start another, offer to resume the current workout or explicitly discard it before beginning the new one. Leaving the screen keeps the workout in progress. Confirm discard when it would remove recorded sets. An occurrence linked to a discarded workout can be started again.

To log a workout after the fact, choose the actual date and enter its exercises and sets. Accept today or an earlier date and allow two completed workouts on the same date. Completing a workout requires at least one valid set. An explicit save applies corrections to the selected workout. Leaving an unsaved correction preserves the saved workout. The date of a live workout defaults to the local date at its start and stays stable across midnight or a time-zone change unless corrected.

The exercise library starts empty. Create a named exercise in context when adding one to a workout or routine, then pick it again by name. Reject blank names and direct the lifter to the existing entry when a name matches. A workout or routine can use the same exercise identities so history stays available.

The set editor asks for positive whole reps and a nonnegative decimal load in kilograms. Leaving load blank or entering zero records a set with no added weight. Show the reps and load from the matching set position in the most recent earlier completed workout for that exercise as hints in the empty inputs, with an explicit last-workout label. When that workout has fewer sets, leave the unmatched hints blank and keep its exact results available. Hints describe past performance and leave the current inputs blank. Quick repeat, effort ratings, warm-up tags, and a rest timer are outside the first-release set-entry flow.

## Schedule rules

Routines support one or more weekdays each week, or an interval of N calendar days from an explicit starting date. Each occurrence belongs to its routine and scheduled date. The actual workout date is stored separately so completing an occurrence late or early keeps future due dates fixed. Multiple routines can be due on the same day, and each has its own completion state. A blank workout can be logged without an occurrence.

Changing a recurrence rule affects its future dates. Occurrences covered by both the old and new rules keep their identity and exceptions. For example, changing a Monday-and-Friday routine to Tuesday and Friday replaces future Mondays with Tuesdays and keeps Fridays. Previously recorded workouts keep their occurrence links and their actual dates.

The lifter can move an individual occurrence to a different date or skip it entirely. A move updates the visible due date and the reminder for that occurrence. A skip removes the occurrence from the actionable schedule and suppresses its reminder. Both actions preserve the recurrence rule and every other occurrence. Keep the original date as the occurrence’s identity, even when it is moved more than once.

Automatically skip an older untouched occurrence once a later occurrence of the same routine comes due, provided the older one is incomplete and has no in-progress workout. Different routines due on the same day remain individually actionable. Skipped occurrences can be shown in the past schedule and linked when logging a workout that actually happened.

The fate of a moved occurrence when its original date is removed by a rule edit, when it lands on another occurrence of the same routine, or when it passes without a workout is open in [ticket 08](tickets/08-move-skip-and-log-individual-occurrences.md).

## History and progress

Group completed workouts by the date performed, with newest first and a stable order within the same day. A workout detail shows its exercises and saved sets in entry order. The exercise progress screen shows exact workout results and two chart views, **All sets** and **Estimated one-rep max**.

- **All sets** is the default. Plot the actual workout date horizontally and weight in kilograms vertically, with each point labeled by its rep count. Show sets with no added weight as bodyweight entries. When several points coincide, show the grouped count and provide every set on selection. Tapping a point or group opens the workout’s exact sets. Also provide results in a readable list.
- **Estimated one-rep max** shows the highest eligible estimate per completed workout and the actual set that produced it. A loaded set with 2–10 reps uses the Epley calculation `kg × (1 + reps ÷ 30)`. A loaded single uses its recorded weight. Use the unrounded value to select the highest estimate, preserve set order to break ties, and round for display. Bodyweight-only sets and sets above 10 reps have no estimate. Keep gaps for workouts with no eligible set and label the series as an estimate. [Formula reference](https://www.rcplondon.ac.uk/media/j1llw4ul/pr_faqs_v51_aug_2025.pdf#page=18)

Both views reflect corrections to a completed workout and show a clear empty state for exercises with insufficient records. The estimate view explains why a workout without qualifying sets has no point.

## Reminders

The owner can enable due-day reminders and change one local reminder time shared across routines. Use the same due dates as the in-app schedule. Offer Android notification permission in context when enabling reminders. When permission is unavailable, show the relevant status in Settings and keep the in-app schedule usable.

Reminders work offline and may arrive after the selected time. Reevaluate reminders when schedules, the reminder time, the device clock, or its time zone change, and after an app restore or device reboot. Before posting a reminder, check that the occurrence is still due and incomplete.

## Manual backup and restore

Export a versioned backup file using the Android document picker. It contains exercise identities, completed and in-progress workouts and their recorded sets, routines, schedule data and occurrence links, and the app settings needed to reconstruct the log. Show confirmation once the file is saved. If saving fails, keep the log available and allow a retry.

Restore only when the app has no training data, including existing exercises, routines, or workouts. Keep the current log intact if restore is unavailable, the picker is canceled, the file is corrupt or incompatible, or the transfer is interrupted. Validate the backup’s format and relationships, preview its contents, and apply it in one transaction after checking that the app is still empty. After a successful restore, show the recovered log and rebuild due-day reminders subject to this phone’s notification permission.

## Private release

Ship a signed APK with a stable Android application ID and signing identity. Keep signing credentials outside the repository. Verify first install, in-place upgrade with saved data, and backup restore into a fresh install. All core workflows must work in airplane mode. The release run includes live logging, resuming an interrupted workout, both recurrence types, reminders, history, and progress.
