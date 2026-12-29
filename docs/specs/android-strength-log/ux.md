# Discipline interaction and visual design

Use the [brand palette, typography, and original logo](../../branding.md) throughout the app. Keep the primary action clear on each screen, make saved workout numbers easy to scan, and place controls for logging within comfortable reach on a phone.

The visual direction is clean and editorial. Use warm white and white surfaces, bold red actions, Instrument Serif for the main display headings, and Instrument Sans for workout data and controls. Give weights and reps large, aligned numerals, with the unit visible where it matters.

## Home screen direction

The functional first iteration uses the [week-first prototype](prototypes/home-comparison.html?variant=b). Open on the current week with today selected. The week strip marks days with planned workouts. Below it, show the selected date and its workouts with a direct start action. Show a blank workout action on any date. Keep an in-progress workout easy to resume even when a different day is selected. The owner wants a separate home design pass after trying this baseline, so its detailed visual changes stay open.

## Phone interaction baseline

- Give interactive controls at least 48 × 48 dp of touch area and enough space to tap the intended control. [Android accessibility guidance](https://developer.android.com/develop/ui/compose/accessibility/api-defaults)
- Make action labels, field labels, validation, and screen-reader reading order clear. Convey states such as due, saved, or invalid with text or a labeled icon as well as color. Include readable values alongside charts.
- Check normal text for at least 4.5:1 contrast. The original muted color `#817C78` is below that threshold against the warm background, so use a darker tone such as `#6F6965` for small secondary copy on that surface. [Android contrast guidance](https://developer.android.com/guide/topics/ui/accessibility/apps)
- Keep the active field and save action reachable with the numeric keyboard open. At larger system font sizes, let content wrap or scroll while keeping controls legible and separate. [Android window insets](https://developer.android.com/develop/ui/compose/system/setup-e2e)
- Give each data-backed screen a deliberate first-use or empty state, a visible success state when feedback is needed, and an inline, recoverable error state where a write can fail.

## Component plan

[Ticket 01](tickets/01-build-shared-compose-components.md) starts the Android project and establishes the shared Compose theme, actions, fields, list rows, empty states, and confirmation dialog. Review them with sample data, then use them in the [first workout and History flows](tickets/02-log-a-blank-workout-offline.md). Build the [week strip and occurrence rows](tickets/06-start-a-weekly-workout-from-the-week-screen.md) with Schedule, the [chart and selected-set detail](tickets/09-see-every-set-in-exercise-progress.md) with exercise progress, and the [estimate view](tickets/10-see-estimated-one-rep-max-over-time.md) on those chart components.

## Review on a phone

For each screen touched by a ticket, review its populated and empty or error states in a phone-sized build. Use realistic workout data, including a long exercise name, several sets, and two workouts on the same date. Review the flow with the keyboard open, larger text enabled, and TalkBack on the critical path. The release review also runs the complete gym workflow in airplane mode on the target phone.

Use the [progress comparison prototype](prototypes/progress-all-sets.html) to review the interaction for selecting a set or estimate. The [history and progress spec](spec.md#history-and-progress) defines the two views in the first release.
