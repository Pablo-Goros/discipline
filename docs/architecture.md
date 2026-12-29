# Discipline Android architecture

## Android application

Discipline is a native Android application written in Kotlin with Jetpack Compose. Compose screens handle the schedule, workout entry, and history. ViewModels hold screen state and pass edits to the data layer, which owns persistence and validation. The existing logo and theme colors carry over as Android resources. See the [native Android decision](adr/0002-native-android.md). [Android architecture recommendations](https://developer.android.com/topic/architecture/recommendations)

## Storage and recovery

The workout repository stores the training log in Room, backed by SQLite in the app’s private storage. The database is the source of truth for workout entry and history, including when the phone has no connection. Use versioned schema migrations and verify that an APK update preserves existing data. See the [storage decision](adr/0001-local-workout-data.md). [Room migrations](https://developer.android.com/training/data-storage/room/migrating-db-versions)

Manual recovery uses a versioned file that contains the training log and the information needed to reconstruct it. Android’s system document picker lets the owner choose where to save the file and later select it for restore. Validate the complete file before writing and apply the restore in a single transaction so an invalid or interrupted import leaves the current database intact. Exclude training data from Android’s automatic cloud backup to keep exports under the owner’s control. [Android document picker](https://developer.android.com/training/data-storage/shared/documents-files) · [Android backup rules](https://developer.android.com/identity/data/autobackup)

## Training data

A workout has a training date and exercises in the order they were performed. Each exercise in a workout has its own ordered sets with reps and load when relevant. Keep a stable identity for each exercise so its results can be found across workouts. Persist set entries as they are recorded, so an in-progress workout survives process death. A retrospective entry or correction uses the same workout records as live logging.

Workout history, last results, and exercise progress are views of the saved workout records. Group progress by exercise and order it by the workout’s training date. Edits to a past workout flow through to those views from the same database.

## Scheduled routines

Store named routines and their recurrence rules locally. Weekly rules generate due dates on each selected weekday. Interval rules generate due dates by counting calendar days from a fixed starting date. Link a completed scheduled workout to its occurrence while preserving the date the workout actually happened. Future due dates come from the rule even when a workout is completed early or late. Multiple routines can be due on the same date. See the [schedule rules](specs/android-strength-log/spec.md#schedule-rules).

Store a move or skip as an exception for a single occurrence. Use the original occurrence identity for completion and reminder checks. Schedule and reminders read the effective due date after applying exceptions.

When a scheduled workout starts, copy the routine’s exercise list into the new workout. Read previous sets from training history for reference and create new set records as the lifter logs them. A routine edit applies to future starts. A workout retains the exercise list it had when started, along with any edits made during that workout. Include routines, recurrence rules, and the links between workouts and their occurrences in the backup.

## Reminders

Generate local notifications from the same occurrence calculation used by the in-app schedule. Use Android inexact alarms for due-day reminders near one configurable local time shared by all routines. Recalculate upcoming reminders when schedules or reminder settings change, after a restore or reboot, and after a clock or time-zone change. Check that an occurrence still needs a reminder before posting. The schedule remains available if Android notification permission is off. [Android alarm scheduling](https://developer.android.com/develop/background-work/services/alarms) · [Notification permission](https://developer.android.com/develop/ui/compose/notifications/notification-permission)

## Installation and updates

Build a signed release APK for direct private installation on the owner’s phone. Keep the Android application ID and signing key stable across updates. Store the release keystore outside the repository and keep a recoverable copy so future builds can update the installed app in place. Verify the initial installation and an update with existing workout data on the target phone. [Android app signing](https://developer.android.com/studio/publish/app-signing)
