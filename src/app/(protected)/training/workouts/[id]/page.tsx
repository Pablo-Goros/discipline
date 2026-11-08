import { readExerciseHistory } from "@/lib/training-history-db";
import { WorkoutEditor } from "@/components/training/workout-editor";
import { workoutEditorData, workoutEditorInclude } from "@/lib/training-workouts";
import { localCalendarDate } from "@/lib/timezone";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteCompletedWorkout, discardWorkout } from "@/app/actions/workouts";
import { FormDialog } from "@/components/forms/form-dialog";
import { prisma } from "@/lib/prisma";
import { requireOnboardedUser } from "@/lib/session";

export default async function WorkoutPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireOnboardedUser();
  const { id } = await params;
  const workout = await prisma.workout.findFirst({
    where: { id, userId: user.id },
    include: workoutEditorInclude,
  });
  if (!workout) notFound();
  const references = Object.fromEntries(
    await Promise.all(
      workout.exercises.map(async (exercise) => {
        const current = await prisma.exercise.findFirst({
          where: { id: exercise.exerciseId, userId: user.id },
        });
        return [
          exercise.id,
          {
            exerciseId: exercise.exerciseId,
            currentName: current?.name ?? exercise.name,
            results: await readExerciseHistory(user.id, exercise.exerciseId),
          },
        ];
      }),
    ),
  );
  return (
    <main className="page-shell">
      <div className="page-inner space-y-6">
        <Link href="/training" className="btn-secondary">
          Back to Training
        </Link>
        <header>
          <h1 className="display-title">{workout.routineName}</h1>
          <p className="muted mt-2">
            {workout.status === "DRAFT" ? "Workout draft" : "Completed workout"}
          </p>
          <p>Training date: {workout.trainingOn.toISOString().slice(0, 10)}</p>
          {workout.occurrence && (
            <p className="muted text-sm">
              Scheduled date:{" "}
              {workout.occurrence.scheduledDate.toISOString().slice(0, 10)}
              {workout.occurrence.originalDate.getTime() !==
              workout.occurrence.scheduledDate.getTime()
                ? ` (moved from ${workout.occurrence.originalDate.toISOString().slice(0, 10)})`
                : ""}
            </p>
          )}
          {workout.completedAt && (
            <p className="muted text-sm">
              Finished:{" "}
              {new Intl.DateTimeFormat("en", {
                timeZone: user.timezone!,
                dateStyle: "medium",
                timeStyle: "short",
              }).format(workout.completedAt)}{" "}
              ({user.timezone})
            </p>
          )}
        </header>
        {workout.status === "DRAFT" && (
          <WorkoutEditor
            references={references}
            initial={workoutEditorData(workout)}
            today={localCalendarDate(user.timezone!)}
          />
        )}
        {workout.status === "COMPLETED" && (
          <details className="space-y-4">
            <summary className="btn-secondary cursor-pointer">
              Correct completed workout
            </summary>
            <WorkoutEditor
              initial={workoutEditorData(workout)}
              today={localCalendarDate(user.timezone!)}
              mode="completed"
              references={references}
            />
          </details>
        )}
        <section className="surface-card space-y-3 p-5" aria-label="Workout exercises">
          <h2 className="text-xl font-semibold">Exercises</h2>
          <ol className="list-inside list-decimal space-y-3">
            {workout.exercises.map((exercise) => (
              <li key={exercise.id}>
                <Link
                  href={`/training/exercises/${exercise.exerciseId}`}
                  className="underline"
                >
                  {exercise.name}
                </Link>{" "}
                · {exercise.measurement === "SECONDS" ? "seconds" : "repetitions"}
                {workout.status === "COMPLETED" && (
                  <>
                    <ul className="ml-5 space-y-1">
                      {exercise.sets.map((set) => (
                        <li key={set.id}>
                          {set.value}{" "}
                          {exercise.measurement === "SECONDS"
                            ? "seconds"
                            : "repetitions"}{" "}
                          · {String(set.weightKg)} kg
                        </li>
                      ))}
                    </ul>
                    {!exercise.sets.length && (
                      <p className="ml-5 muted text-sm">No sets recorded</p>
                    )}
                  </>
                )}
              </li>
            ))}
          </ol>
          <p className="muted text-sm">
            The exercises and their order stay fixed for this workout.
          </p>
        </section>
        {workout.status === "DRAFT" && (
          <FormDialog
            action={discardWorkout}
            title="Discard workout"
            triggerLabel="Discard workout"
            submitLabel="Confirm discard"
            description="This removes the draft without completing a workout."
          >
            <input type="hidden" name="id" value={workout.id} />
          </FormDialog>
        )}
        {workout.status === "COMPLETED" && (
          <FormDialog
            action={deleteCompletedWorkout}
            title="Delete completed workout"
            triggerLabel="Delete completed workout"
            submitLabel="Confirm deletion"
            description="Permanently remove this workout and its recorded sets from your history and completed counts."
          >
            <input type="hidden" name="id" value={workout.id} />
            <input type="hidden" name="revision" value={workout.revision} />
          </FormDialog>
        )}
      </div>
    </main>
  );
}
