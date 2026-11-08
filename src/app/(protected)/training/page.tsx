import { readTrainingSchedule } from "@/lib/training-schedules-db";

import { TrainingConsistencySection } from "@/components/training/training-consistency-section";

import Link from "next/link";
import { startWorkout } from "@/app/actions/workouts";
import { TrainingScheduleSection } from "@/components/training/training-schedule-section";
import { localCalendarDate } from "@/lib/timezone";
import {
  archiveRoutine,
  createExercise,
  renameExercise,
  saveRoutine,
} from "@/app/actions/training";
import { FormDialog } from "@/components/forms/form-dialog";
import { RoutineFields } from "@/components/training/routine-fields";
import { prisma } from "@/lib/prisma";
import { requireOnboardedUser } from "@/lib/session";

export default async function TrainingPage() {
  const user = await requireOnboardedUser();
  const occurrences = await readTrainingSchedule(
    user.id,
    localCalendarDate(user.timezone!),
  );
  const [exercises, routines, draft, completed] = await Promise.all([
    prisma.exercise.findMany({ where: { userId: user.id }, orderBy: { name: "asc" } }),
    prisma.routine.findMany({
      where: { userId: user.id },
      include: {
        exercises: { orderBy: { position: "asc" }, include: { exercise: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.workout.findFirst({ where: { userId: user.id, status: "DRAFT" } }),
    prisma.workout.findMany({
      where: { userId: user.id, status: "COMPLETED" },
      include: { exercises: { include: { sets: true } } },
      orderBy: [{ trainingOn: "desc" }, { completedAt: "desc" }, { id: "desc" }],
    }),
  ]);
  return (
    <main className="page-shell">
      <div className="page-inner space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="display-title">Training</h1>
            <p className="muted mt-2">Your routines and training log</p>
          </div>
          <FormDialog
            action={saveRoutine}
            title="New routine"
            triggerLabel="New routine"
            submitLabel="Create routine"
            description="Choose your exercises and their order."
          >
            <RoutineFields exercises={exercises} />
          </FormDialog>
        </header>
        {draft && (
          <section className="surface-card p-5 space-y-2" aria-label="Active workout">
            <h2 className="text-xl font-semibold">
              Workout in progress: {draft.routineName}
            </h2>
            <p className="muted">
              Resume or discard this workout before starting another.
            </p>
            <Link href={`/training/workouts/${draft.id}`} className="btn-primary">
              Resume workout
            </Link>
          </section>
        )}
        <section className="space-y-4" aria-label="Routines">
          <h2 className="text-xl font-semibold">Routines</h2>
          {!routines.length && (
            <p className="surface-card p-6 muted">
              No routines yet. Create exercises, then organize a routine.
            </p>
          )}
          {routines.map((routine) => (
            <article key={routine.id} className="surface-card space-y-3 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-semibold">{routine.name}</h3>
                {routine.archivedAt ? (
                  <span className="muted">Archived</span>
                ) : (
                  <FormDialog
                    action={saveRoutine}
                    title={`Edit ${routine.name}`}
                    triggerLabel={`Edit ${routine.name}`}
                    submitLabel="Save routine"
                    description="Changes apply to future workouts."
                    destructiveAction={archiveRoutine}
                    destructiveLabel="Archive routine"
                  >
                    <input type="hidden" name="id" value={routine.id} />
                    <RoutineFields
                      exercises={exercises}
                      initialName={routine.name}
                      initialIds={routine.exercises.map((e) => e.exerciseId)}
                    />
                  </FormDialog>
                )}
              </div>
              {!routine.archivedAt && routine.exercises.length > 0 && !draft && (
                <FormDialog
                  action={startWorkout}
                  title={`Start ${routine.name}`}
                  triggerLabel={`Start ${routine.name}`}
                  submitLabel="Start workout"
                  description="Record training today or a past date."
                >
                  <input type="hidden" name="routineId" value={routine.id} />
                  <label className="grid gap-1 font-semibold">
                    Training date
                    <input
                      className="field"
                      type="date"
                      name="trainingOn"
                      required
                      max={localCalendarDate(user.timezone!)}
                      defaultValue={localCalendarDate(user.timezone!)}
                    />
                  </label>
                  <label className="mt-3 grid gap-1 font-semibold">
                    Scheduled workout (optional)
                    <select className="field" name="occurrenceId" defaultValue="">
                      <option value="">Unscheduled workout</option>
                      {occurrences
                        .filter(
                          (occurrence) =>
                            occurrence.routineId === routine.id &&
                            !occurrence.workout &&
                            !occurrence.skipped,
                        )
                        .map((occurrence) => (
                          <option key={occurrence.id} value={occurrence.id}>
                            {occurrence.scheduledDate.toISOString().slice(0, 10)} ·{" "}
                            {routine.name}
                          </option>
                        ))}
                    </select>
                  </label>
                </FormDialog>
              )}
              <ol className="list-inside list-decimal space-y-1">
                {routine.exercises.map((entry) => (
                  <li key={entry.id}>{entry.exercise.name}</li>
                ))}
              </ol>
              {!routine.exercises.length && (
                <p className="muted">Add an exercise before starting a workout.</p>
              )}
            </article>
          ))}
        </section>
        <TrainingConsistencySection
          userId={user.id}
          today={localCalendarDate(user.timezone!)}
          workouts={completed}
        />
        <TrainingScheduleSection
          userId={user.id}
          today={localCalendarDate(user.timezone!)}
        />
        <section className="surface-card space-y-4 p-5" aria-label="Exercises">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Exercises</h2>
            <FormDialog
              action={createExercise}
              title="New exercise"
              triggerLabel="New exercise"
              submitLabel="Create exercise"
              description="Measurement is permanent. Create separate exercises for variants."
            >
              <label className="grid gap-1 font-semibold">
                Exercise name
                <input className="field" name="name" required maxLength={100} />
              </label>
              <label className="mt-3 grid gap-1 font-semibold">
                Measurement
                <select className="field" name="measurement">
                  <option value="REPETITIONS">Repetitions</option>
                  <option value="SECONDS">Seconds</option>
                </select>
              </label>
            </FormDialog>
          </div>
          {!exercises.length && (
            <p className="muted">
              No exercises yet. Add the movements or holds you perform.
            </p>
          )}
          <ul className="divide-y divide-[var(--border)]">
            {exercises.map((exercise) => (
              <li
                key={exercise.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <Link
                    href={`/training/exercises/${exercise.id}`}
                    className="underline"
                  >
                    {exercise.name}
                  </Link>
                  <p className="muted text-sm">
                    {exercise.measurement === "SECONDS" ? "Seconds" : "Repetitions"}
                  </p>
                </div>
                <FormDialog
                  action={renameExercise}
                  title={`Rename ${exercise.name}`}
                  triggerLabel={`Rename ${exercise.name}`}
                  submitLabel="Save exercise"
                  description="Renaming keeps the same exercise and its history."
                >
                  <input type="hidden" name="id" value={exercise.id} />
                  <label className="grid gap-1 font-semibold">
                    Exercise name
                    <input
                      className="field"
                      name="name"
                      defaultValue={exercise.name}
                      required
                      maxLength={100}
                    />
                  </label>
                </FormDialog>
              </li>
            ))}
          </ul>
        </section>
        <section className="surface-card space-y-4 p-5" aria-label="Completed workouts">
          <h2 className="text-xl font-semibold">Completed workouts</h2>
          {!completed.length && (
            <p className="muted">
              No completed workouts yet. Finish a workout with at least one recorded set
              to begin your history.
            </p>
          )}
          <ol className="divide-y divide-[var(--border)]">
            {completed.map((workout) => (
              <li key={workout.id} className="py-3">
                <Link
                  href={`/training/workouts/${workout.id}`}
                  className="font-semibold text-[var(--accent)]"
                >
                  {workout.trainingOn.toISOString().slice(0, 10)} ·{" "}
                  {workout.routineName}
                </Link>
                <p className="muted text-sm">
                  {workout.exercises.reduce(
                    (count, exercise) => count + exercise.sets.length,
                    0,
                  )}{" "}
                  recorded sets
                </p>
              </li>
            ))}
          </ol>
        </section>{" "}
      </div>
    </main>
  );
}
