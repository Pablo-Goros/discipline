# 10: See estimated one-rep max over time

**Spec:** [Discipline Android first release](../spec.md)
**Status:** ready-for-agent

## What to build

Add a clearly labeled estimate view beside All sets and let the lifter see the actual set behind each estimate.

## Acceptance criteria

- [ ] Switch between All sets and Estimated one-rep max for the same exercise.
- [ ] Apply the spec formula to loaded sets with 2–10 reps, use the recorded weight for a single, and exclude sets without added load and sets above ten reps.
- [ ] A set of 80 kg × 2 displays an estimate of about 85.3 kg. A point identifies the best eligible estimate from its workout and shows that actual set.
- [ ] Keep a gap when a workout has no qualifying set and explain an empty estimate view. Verify that corrections recompute estimates from saved data.
- [ ] Display the formula explanation and an equivalent text list so the chart is usable without reading its graphics.

## Blocked by

- [09: See every set in exercise progress](09-see-every-set-in-exercise-progress.md)
