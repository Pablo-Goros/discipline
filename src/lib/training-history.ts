export type ExerciseResult = {
  workoutId: string;
  trainingOn: string;
  routineName: string;
  exerciseName: string;
  measurement: "REPETITIONS" | "SECONDS";
  sets: { value: number; weightKg: string }[];
};

/** A session precedes another by actual date, then stable workout identity. */
export function precedingExerciseResults<
  T extends { workoutId: string; trainingOn: string },
>(results: readonly T[], trainingOn: string, workoutId: string): T | null {
  return (
    results
      .filter(
        (result) =>
          result.trainingOn < trainingOn ||
          (result.trainingOn === trainingOn && result.workoutId < workoutId),
      )
      .sort(
        (a, b) =>
          b.trainingOn.localeCompare(a.trainingOn) ||
          b.workoutId.localeCompare(a.workoutId),
      )[0] ?? null
  );
}
