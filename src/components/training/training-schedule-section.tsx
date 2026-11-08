import { ScheduledWorkoutAction } from "@/components/training/scheduled-workout-action";
import { scheduledWorkoutStatus } from "@/lib/training-schedule";
import {
  saveTrainingSchedule,
  moveScheduledWorkout,
  skipScheduledWorkout,
} from "@/app/actions/training-schedules";
import { FormDialog } from "@/components/forms/form-dialog";
import { prisma } from "@/lib/prisma";
import { readTrainingSchedule } from "@/lib/training-schedules-db";

const weekdays = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export async function TrainingScheduleSection({
  userId,
  today,
}: {
  userId: string;
  today: string;
}) {
  const [occurrences, routines] = await Promise.all([
    readTrainingSchedule(userId, today),
    prisma.routine.findMany({
      where: { userId, archivedAt: null },
      include: { schedules: { where: { endsBefore: null } } },
      orderBy: { name: "asc" },
    }),
  ]);
  return (
    <section className="surface-card space-y-4 p-5" aria-label="Scheduled workouts">
      <h2 className="text-xl font-semibold">Scheduled workouts</h2>
      <p className="muted">
        Optional weekday plans. Missed workouts stay on their planned date. Upcoming
        plans show the next four weeks.
      </p>
      <div className="flex flex-wrap gap-3">
        {routines.map((routine) => (
          <FormDialog
            key={routine.id}
            action={saveTrainingSchedule}
            title={`Schedule ${routine.name}`}
            triggerLabel={`Schedule ${routine.name}`}
            submitLabel="Save schedule"
            description="Choose recurring weekdays. Clear all days to stop future plans."
          >
            <input type="hidden" name="routineId" value={routine.id} />
            <fieldset className="grid gap-3">
              <legend className="mb-3 font-semibold">Recurring weekdays</legend>
              {weekdays.map((label, day) => (
                <label key={day} className="flex min-h-10 items-center gap-3">
                  <input
                    type="checkbox"
                    name="weekdays"
                    value={day}
                    defaultChecked={
                      routine.schedules[0]?.weekdays.includes(day) ?? false
                    }
                  />
                  {label}
                </label>
              ))}
            </fieldset>
          </FormDialog>
        ))}
      </div>
      {!occurrences.length ? (
        <p className="muted">
          No scheduled workouts. Choose weekdays for a routine to plan ahead.
        </p>
      ) : (
        <ul className="divide-y divide-[var(--border)]">
          {occurrences.map((occurrence) => (
            <li
              key={occurrence.id}
              className="flex flex-wrap justify-between gap-2 py-3"
            >
              <span>{occurrence.routine.name}</span>
              <span>
                <time dateTime={occurrence.scheduledDate.toISOString().slice(0, 10)}>
                  {occurrence.scheduledDate.toISOString().slice(0, 10)}
                </time>{" "}
                ·{" "}
                {scheduledWorkoutStatus(
                  occurrence.scheduledDate.toISOString().slice(0, 10),
                  today,
                  {
                    skipped: occurrence.skipped,
                    archived: Boolean(occurrence.routine.archivedAt),
                    ...(occurrence.workout
                      ? { workoutStatus: occurrence.workout.status }
                      : {}),
                  },
                )}
              </span>
              {occurrence.isException &&
                occurrence.originalDate.getTime() !==
                  occurrence.scheduledDate.getTime() && (
                  <p className="muted w-full text-sm">
                    Moved from {occurrence.originalDate.toISOString().slice(0, 10)}
                  </p>
                )}
              <ScheduledWorkoutAction occurrence={occurrence} today={today} />
              {!occurrence.routine.archivedAt && !occurrence.workout && (
                <FormDialog
                  action={moveScheduledWorkout}
                  title="Change scheduled workout"
                  triggerLabel={`Change ${occurrence.routine.name} on ${occurrence.scheduledDate.toISOString().slice(0, 10)}`}
                  submitLabel="Move workout"
                  description="Move this occurrence without changing the recurring weekdays."
                  destructiveAction={skipScheduledWorkout}
                  destructiveLabel="Skip workout"
                >
                  <input type="hidden" name="occurrenceId" value={occurrence.id} />
                  <label className="grid gap-1 font-semibold">
                    Scheduled date
                    <input
                      className="field"
                      type="date"
                      name="scheduledDate"
                      defaultValue={occurrence.scheduledDate.toISOString().slice(0, 10)}
                      required
                    />
                  </label>
                </FormDialog>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
