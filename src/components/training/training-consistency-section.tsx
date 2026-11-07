import Link from "next/link";
import { saveTrainingGoal } from "@/app/actions/training-goals";
import { FormDialog } from "@/components/forms/form-dialog";
import { prisma } from "@/lib/prisma";
import { summarizeTrainingWeeks } from "@/lib/training-consistency";
import { addScheduleDays, scheduleDate } from "@/lib/training-schedule";

type CalendarWorkout = { id: string; routineName: string; trainingOn: Date };

function CompletedMonth({
  month,
  workouts,
}: {
  month: string;
  workouts: readonly CalendarWorkout[];
}) {
  const first = scheduleDate(`${month}-01`);
  const monthIndex = first.getUTCMonth();
  const last = new Date(first);
  last.setUTCMonth(monthIndex + 1, 0);
  const offset = (first.getUTCDay() + 6) % 7;
  const days = Array.from(
    { length: last.getUTCDate() },
    (_, index) => `${month}-${String(index + 1).padStart(2, "0")}`,
  );
  const title = new Intl.DateTimeFormat("en", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(first);
  return (
    <section className="space-y-3" aria-label={`Completed workouts in ${title}`}>
      <h3 className="font-semibold">{title}</h3>
      <div className="grid grid-cols-7 gap-1 text-center text-xs" aria-hidden="true">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: offset }, (_, index) => (
          <div key={`space-${index}`} aria-hidden="true" />
        ))}
        {days.map((date) => {
          const sessions = workouts.filter(
            (workout) => workout.trainingOn.toISOString().slice(0, 10) === date,
          );
          return (
            <div
              key={date}
              className={`min-h-16 rounded-lg border border-[var(--border)] p-1 text-center ${sessions.length ? "bg-[var(--surface-active)]" : ""}`}
              aria-label={`${date}: ${sessions.length} completed workouts`}
            >
              <time dateTime={date} className="text-sm">
                {Number(date.slice(8))}
              </time>
              {sessions.length > 0 && (
                <p className="text-xs font-semibold">{sessions.length} done</p>
              )}
              <div className="flex flex-wrap justify-center gap-1">
                {sessions.map((workout, index) => (
                  <Link
                    key={workout.id}
                    href={`/training/workouts/${workout.id}`}
                    aria-label={`View ${workout.routineName} on ${date}, workout ${index + 1}`}
                    className="grid min-h-7 min-w-7 place-items-center rounded font-bold text-[var(--accent)] underline"
                  >
                    {index + 1}
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <p className="sr-only">Select a recorded workout to view its sets.</p>
    </section>
  );
}

export async function TrainingConsistencySection({
  userId,
  today,
  workouts,
}: {
  userId: string;
  today: string;
  workouts: readonly CalendarWorkout[];
}) {
  const goals = await prisma.trainingGoal.findMany({
    where: { userId },
    orderBy: { effectiveWeek: "asc" },
  });
  const weeks = summarizeTrainingWeeks(
    today,
    workouts.map((workout) => workout.trainingOn.toISOString().slice(0, 10)),
    goals.map((goal) => ({
      effectiveWeek: goal.effectiveWeek.toISOString().slice(0, 10),
      target: goal.target,
    })),
  );
  const current = weeks.at(-1)!;
  const months = [
    ...new Set([
      today.slice(0, 7),
      ...workouts.map((workout) => workout.trainingOn.toISOString().slice(0, 7)),
    ]),
  ]
    .sort()
    .reverse();
  return (
    <section className="surface-card space-y-5 p-5" aria-label="Training consistency">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Training consistency</h2>
        <FormDialog
          action={saveTrainingGoal}
          title="Weekly training goal"
          triggerLabel={current.goal === null ? "Set goal" : "Change goal"}
          submitLabel="Save training goal"
          description="Changes apply to this Monday–Sunday week onward. Earlier goals stay unchanged."
        >
          <label className="grid gap-1 font-semibold">
            Weekly workout goal
            <input
              name="target"
              type="number"
              className="field"
              min={1}
              max={2147483647}
              step={1}
              required
              defaultValue={current.goal ?? ""}
            />
          </label>
        </FormDialog>
      </div>
      <p aria-label="This week's completed workouts" className="font-semibold">
        This week: {current.completed} completed
        {current.goal === null ? " · No goal set" : ` / ${current.goal} goal`}
      </p>
      <p className="muted text-sm">
        Each completed workout counts once on its actual training date. Weeks run
        Monday–Sunday.
      </p>
      <div className="grid gap-6 xl:grid-cols-2">
        {months.map((month) => (
          <CompletedMonth key={month} month={month} workouts={workouts} />
        ))}
      </div>
      <div className="space-y-2">
        <h3 className="font-semibold">Weekly totals</h3>
        <ul className="divide-y divide-[var(--border)]">
          {[...weeks].reverse().map((week) => (
            <li key={week.week} className="flex flex-wrap justify-between gap-2 py-3">
              <span>
                <time dateTime={week.week}>{week.week}</time> –{" "}
                {addScheduleDays(week.week, 6)}
              </span>
              <span>
                {week.completed} completed
                {week.goal === null ? " · No goal set" : ` / ${week.goal} goal`}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
