# Discipline for Android

Discipline is a personal strength-training log for one person using an Android phone. Its purpose is to make it easy to record gym sessions and look up what was done last time.

## First release

- Install and launch Discipline on the owner’s Android phone from a privately shared APK.
- Log exercises, sets, reps, and load while lifting. Resume an in-progress workout after leaving the app. Enter past workouts and correct saved entries afterward.
- Name and schedule recurring workouts. Support routines on one or more weekdays, such as Upper on Mondays and Fridays, and every-N-day routines, such as Lower Body A every five days. Training early or late keeps future due dates on the same schedule.
- Move or skip a single scheduled occurrence while keeping future dates on the same cadence.
- See due and upcoming workouts in the app and receive phone reminders on due days near one configurable time shared by all routines.
- Start a scheduled workout with the routine’s ordered exercise list and see past weights and reps while entering the current sets. Start a blank workout for training outside the schedule.
- Browse past workouts, see the last recorded results for each exercise, and compare performance over time with exercise progress charts.
- Use the log offline without an account. Save a manual backup and restore it on a replacement Android phone.
- Carry forward the Discipline name, the existing logo, and the red-and-white visual identity. See the [branding reference](branding.md).

## Out of scope

- The former product’s habits, tasks, daily planning, and body-weight tracking.
- Cardio and other sport-specific logging in the first release.
- iOS and desktop clients for the training log.
- Automatic cloud sync and a hosted workout service.

## Release checks

- Install and update the app on the owner’s phone while retaining saved workouts.
- Record and review a strength workout in airplane mode, then reopen the app and find the saved workout.
- Leave the app partway through a workout and return to the sets already entered. Enter a missed workout afterward or correct a saved set.
- Find the load and reps from the last completed workout for an exercise. Verify that a correction is reflected in the exercise’s progress view.
- Start a scheduled routine and find its exercises ready to log, with the last results available for reference.
- Set up Lower Body A every five days and Upper every Monday. Verify that the correct routines are due, including when both fall on the same date.
- Log Saturday’s Lower Body A on Monday and verify that it appears in Monday’s history and that the next occurrence is still Thursday.
- Receive a due-day reminder with the app closed and the phone offline. Verify that the schedule stays visible if notification permission is disabled.
- Export and restore into a fresh install with the same workouts, routines, and schedules.

## Web app cutover

The Android training log starts empty. The former web app’s implementation and planning files are available in Git history. Retirement of any hosted instance and its habit, task, plan, and body-weight data is separate from repository cleanup.

The [decision map](decision-map.md) tracks project decisions. The [first-release spec](specs/android-strength-log/spec.md) and [implementation tickets](specs/android-strength-log/tickets/README.md) define the behavior and build order.
