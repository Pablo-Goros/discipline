import Link from "next/link";
import { notFound } from "next/navigation";
import { requireOnboardedUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { readExerciseHistory } from "@/lib/training-history-db";

export default async function ExerciseHistoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireOnboardedUser();
  const { id } = await params;
  const exercise = await prisma.exercise.findFirst({ where: { id, userId: user.id } });
  if (!exercise) notFound();
  const history = await readExerciseHistory(user.id, id);
  return (
    <main className="page-shell">
      <div className="page-inner space-y-6">
        <Link href="/training" className="btn-secondary">
          Back to Training
        </Link>
        <header>
          <h1 className="display-title">{exercise.name}</h1>
          <p className="muted mt-2">
            Completed exercise history ·{" "}
            {exercise.measurement === "SECONDS" ? "seconds" : "repetitions"}
          </p>
        </header>
        {!history.length && <p className="surface-card p-5">No completed sets yet.</p>}
        {history.map((result, index) => (
          <article
            key={`${result.workoutId}-${index}`}
            className="surface-card space-y-3 p-5"
          >
            <h2 className="text-xl font-semibold">
              <Link href={`/training/workouts/${result.workoutId}`}>
                {result.trainingOn} · {result.routineName}
              </Link>
            </h2>
            <p>Recorded as: {result.exerciseName}</p>
            <ol className="list-inside list-decimal">
              {result.sets.map((set, index) => (
                <li key={index}>
                  {set.value}{" "}
                  {result.measurement === "SECONDS" ? "seconds" : "repetitions"} ·{" "}
                  {set.weightKg} kg
                </li>
              ))}
            </ol>
          </article>
        ))}
      </div>
    </main>
  );
}
