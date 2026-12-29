# 09: See every set in exercise progress

**Spec:** [Discipline Android first release](../spec.md)
**Status:** ready-for-agent

## What to build

Open exercise progress from History and see the observed weights and rep counts together over time.

## Acceptance criteria

- [ ] Show all sets by default, with dates horizontally, a kilogram scale vertically, and rep counts on the points.
- [ ] Select a point and see the exact set and its workout. Group overlapping points with an explicit count and reveal every underlying set on selection.
- [ ] Show bodyweight sets as no added load, and make exact results available in a readable list that does not depend on the chart.
- [ ] Use clear empty and single-workout states. Verify that an updated saved set changes both the chart and list.
- [ ] Review chart labels at phone width and larger font size. Use readable labels for the exercise, dates, units, and selected sets.

## Blocked by

- [02: Log a blank workout offline](02-log-a-blank-workout-offline.md)
