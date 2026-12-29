# Discipline Android decision map

## Destination

Define the first release of the personal Android strength-training log and the architecture needed to install it, record workouts, and keep a usable history.

## Open decisions

The first release has no open project-level decisions.

## Decisions so far

- The replacement is a personal Android gym strength log with the Discipline name, logo, and red-and-white identity. See the [project overview](project.md).
- The first release will be installed from a private APK. See the [Android release approach](architecture.md#installation-and-updates).
- The phone owns workout history, with manual backup and restore. See the [storage decision](adr/0001-local-workout-data.md).
- The log supports live set entry, recovery of an in-progress workout, and retrospective entry and correction. See the [first release scope](project.md#first-release).
- History includes last results and progress charts by exercise. See the [first release scope](project.md#first-release).
- The Android log starts empty. The old web app and its data can be discarded at cutover. See the [cutover decision](project.md#web-app-cutover).
- Named routines can repeat on a fixed weekday or every N days. See [scheduled routines](architecture.md#scheduled-routines).
- Interval schedules count from a fixed starting date. Completing a workout early or late preserves future due dates. See [scheduled routines](architecture.md#scheduled-routines).
- Starting a routine brings in its exercises and shows past results as a reference. See [scheduled routines](architecture.md#scheduled-routines).
- Due and upcoming workouts appear in the app, and the phone sends reminders near one configurable time. See [reminders](architecture.md#reminders).
- Use native Android with Kotlin and Jetpack Compose. See the [native Android decision](adr/0002-native-android.md).
- The first design pass uses a week-first home and clean editorial styling. The owner wants a separate home refinement after trying the first implementation. See the [interaction and visual design](specs/android-strength-log/ux.md#home-screen-direction).
- Exercise progress shows all sets and an estimated one-rep max. See [history and progress](specs/android-strength-log/spec.md#history-and-progress).
- A scheduled occurrence can be moved or skipped independently. An older unresolved occurrence is skipped when a later one comes due under the conditions in the [schedule rules](specs/android-strength-log/spec.md#schedule-rules).

## Not yet specified

- Detailed visual changes to the first iteration of the home screen are tracked in the [open design ticket](specs/android-strength-log/tickets/14-refine-the-week-first-home-design.md).
- Move conflicts and the fate of a moved occurrence after a rule edit or missed date are tracked in the [open occurrence ticket](specs/android-strength-log/tickets/08-move-skip-and-log-individual-occurrences.md).
- The minimum supported Android version can be set against the owner’s phone when setting up the build.

## Out of scope

See the [project exclusions](project.md#out-of-scope).
