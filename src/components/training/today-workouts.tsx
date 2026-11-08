import { scheduledWorkoutStatus } from "@/lib/training-schedule";
import Link from "next/link";
import { ScheduledWorkoutAction } from "@/components/training/scheduled-workout-action";
import { readTrainingSchedule } from "@/lib/training-schedules-db";

export async function TodayWorkouts({
  userId,
  today,
}: {
  userId: string;
  today: string;
}) {
  const occurrences = await readTrainingSchedule(userId, today, today);
  return (
    <section className="surface-card p-5 sm:p-6" aria-labelledby="today-workouts-title">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="today-workouts-title" className="text-lg font-bold text-slate-950">
          Today&apos;s workouts
        </h2>
        <Link
          href="/training"
          className="text-sm font-semibold text-[var(--accent)] hover:underline"
        >
          Training
        </Link>
      </div>
      {!occurrences.length ? (
        <p className="mt-4 text-sm text-[var(--muted)]">
          No workouts scheduled for today.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-[var(--border)]">
          {occurrences.map((occurrence) => (
            <li
              key={occurrence.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <div className="min-w-0">
                <h3 className="break-words font-semibold">{occurrence.routine.name}</h3>
                <p className="mt-1 text-sm text-[var(--muted)]">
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
                </p>
              </div>
              <ScheduledWorkoutAction occurrence={occurrence} today={today} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
