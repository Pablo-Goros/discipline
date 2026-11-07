import Link from "next/link";
import { precedingExerciseResults, type ExerciseResult } from "@/lib/training-history";

export type ExerciseReference = {
  exerciseId: string;
  currentName: string;
  results: ExerciseResult[];
};
export function PreviousExerciseResults({
  reference,
  trainingOn,
  workoutId,
}: {
  reference: ExerciseReference;
  trainingOn: string;
  workoutId: string;
}) {
  const previous = precedingExerciseResults(reference.results, trainingOn, workoutId);
  return (
    <aside
      className="rounded-xl border border-[var(--border)] p-3"
      aria-label={`Previous results for ${reference.currentName}`}
    >
      <Link
        href={`/training/exercises/${reference.exerciseId}`}
        className="font-semibold underline"
      >
        {reference.currentName} history
      </Link>
      <p className="muted text-sm">Previous completed results · reference only</p>
      {previous ? (
        <>
          <p>
            {previous.trainingOn} · {previous.routineName} · recorded as{" "}
            {previous.exerciseName}
          </p>
          <ol className="list-inside list-decimal">
            {previous.sets.map((set, index) => (
              <li key={index}>
                {set.value}{" "}
                {previous.measurement === "SECONDS" ? "seconds" : "repetitions"} ·{" "}
                {set.weightKg} kg
              </li>
            ))}
          </ol>
        </>
      ) : (
        <p className="muted text-sm">No preceding completed sets.</p>
      )}
    </aside>
  );
}
