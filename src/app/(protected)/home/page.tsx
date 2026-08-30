import Link from "next/link";
import { completeHabit, undoHabitCompletion } from "@/app/actions/habits";
import { completeTask, reopenTask } from "@/app/actions/tasks";
import { HabitIcon } from "@/components/habits/habit-icons";
import { habitScheduleText } from "@/components/habits/habit-schedule";
import { isHabitEligibleOn } from "@/lib/habits";
import { prisma } from "@/lib/prisma";
import { requireOnboardedUser } from "@/lib/session";
import { isTaskOverdue } from "@/lib/tasks";
import { localCalendarDate } from "@/lib/timezone";
import { inclusiveAverage } from "@/lib/weight";

type TodayTask = {
  id: string;
  title: string;
  scheduledFor: Date | null;
  scheduledTime: string | null;
  completedAt: Date | null;
  deletedAt: Date | null;
};

function taskDate(task: TodayTask) {
  return task.scheduledFor?.toISOString().slice(0, 10) ?? null;
}

function TaskRow({ task }: { task: TodayTask }) {
  const complete = Boolean(task.completedAt);
  return (
    <article className="flex items-center justify-between gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <div>
        <h3
          className={`font-bold ${complete ? "text-slate-500 line-through" : "text-slate-950"}`}
        >
          {task.title}
        </h3>
        {task.scheduledTime && (
          <p className="mt-1 text-sm text-slate-600">{task.scheduledTime}</p>
        )}
      </div>
      <form action={complete ? reopenTask : completeTask}>
        <input type="hidden" name="id" value={task.id} />
        <button
          className={
            complete
              ? "min-h-11 rounded-xl border border-slate-300 px-4 font-semibold text-slate-700 hover:bg-slate-100"
              : "btn-primary"
          }
        >
          {complete ? "Reopen" : "Complete"}
        </button>
      </form>
    </article>
  );
}

function TaskLane({
  title,
  tasks,
  tone = "default",
}: {
  title: string;
  tasks: TodayTask[];
  tone?: "default" | "danger";
}) {
  if (!tasks.length) return null;
  return (
    <section className="mt-8">
      <h2
        className={`text-xl font-bold ${tone === "danger" ? "text-red-800" : "text-slate-950"}`}
      >
        {title}
      </h2>
      <div className="mt-3 grid gap-3">
        {tasks.map((task) => (
          <TaskRow key={task.id} task={task} />
        ))}
      </div>
    </section>
  );
}

export default async function HomePage() {
  const user = await requireOnboardedUser();
  const timezone = user.timezone;
  if (!timezone) throw new Error("Confirm a timezone before viewing Today.");
  const today = localCalendarDate(timezone);
  const todayDate = new Date(`${today}T00:00:00.000Z`);
  const weekStart = new Date(`${today}T00:00:00.000Z`);
  weekStart.setUTCDate(weekStart.getUTCDate() - 6);
  const [habits, tasks, plan, weightEntries, profile] = await Promise.all([
    prisma.habit.findMany({
      where: { userId: user.id },
      include: {
        completions: { where: { completedOn: todayDate }, select: { id: true } },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.task.findMany({
      where: { userId: user.id, deletedAt: null },
      orderBy: [{ scheduledFor: "asc" }, { createdAt: "asc" }],
    }),
    prisma.dailyPlan.findUnique({
      where: { userId_plannedFor: { userId: user.id, plannedFor: todayDate } },
      include: {
        mustTask: true,
        shouldTasks: { include: { task: true }, orderBy: { position: "asc" } },
      },
    }),
    prisma.weightEntry.findMany({
      where: { userId: user.id, recordedOn: { gte: weekStart, lte: todayDate } },
      orderBy: { recordedOn: "asc" },
    }),
    prisma.user.findUniqueOrThrow({
      where: { id: user.id },
      select: { weightGoalKg: true },
    }),
  ]);
  const weightPoints = weightEntries.map((entry) => ({
    recordedOn: entry.recordedOn.toISOString().slice(0, 10),
    weightKg: Number(entry.weightKg),
  }));
  const latestWeight = weightPoints.at(-1)?.weightKg ?? null;
  const sevenDayWeight = inclusiveAverage(weightPoints, today, 7);
  const weightGoal = profile.weightGoalKg ? Number(profile.weightGoalKg) : null;
  const eligibleHabits = habits.filter((habit) =>
    isHabitEligibleOn(
      { ...habit, createdOn: habit.createdOn.toISOString().slice(0, 10) },
      today,
    ),
  );
  const must = plan?.mustTask && !plan.mustTask.deletedAt ? [plan.mustTask] : [];
  const should =
    plan?.shouldTasks.map((item) => item.task).filter((task) => !task.deletedAt) ?? [];
  const plannedIds = new Set([...must, ...should].map((task) => task.id));
  const scheduled = tasks.filter(
    (task) => taskDate(task) === today && !plannedIds.has(task.id),
  );
  const overdue = tasks.filter(
    (task) =>
      isTaskOverdue({ ...task, scheduledFor: taskDate(task) }, today) &&
      !plannedIds.has(task.id),
  );

  return (
    <main className="page-shell">
      <div className="page-inner">
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold tracking-wide text-[var(--accent)] uppercase">
                Today · {today}
              </p>
              <h1 className="display-title mt-2">Good to see you, {user.name}.</h1>
            </div>
            <Link
              className="inline-flex min-h-11 items-center rounded-xl border border-[var(--accent)] px-4 py-2 font-semibold text-[var(--accent)] hover:bg-[var(--accent-soft)]"
              href="/habits"
            >
              Habits
            </Link>
          </div>
          <Link
            href="/weight"
            className="surface-card mt-6 grid gap-4 p-5 transition hover:border-[var(--accent)] sm:grid-cols-3"
            aria-label="View weight tracking"
          >
            <div>
              <p className="eyebrow">Weight</p>
              <p className="mt-2 text-xl font-semibold">
                {latestWeight === null ? "No entries" : `${latestWeight.toFixed(2)} kg`}
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--muted)]">7-day average</p>
              <p className="mt-2 text-xl font-semibold">
                {sevenDayWeight === null ? "—" : `${sevenDayWeight.toFixed(2)} kg`}
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--muted)]">Goal</p>
              <p className="mt-2 text-xl font-semibold">
                {weightGoal === null ? "Not set" : `${weightGoal.toFixed(2)} kg`}
              </p>
            </div>
          </Link>
          <div className="mt-8 flex items-baseline justify-between gap-3">
            <h2 className="text-xl font-bold text-slate-950">
              Today&apos;s priorities
            </h2>
            <Link
              className="text-sm font-semibold text-[var(--accent)] hover:underline"
              href="/plan"
            >
              Edit plan
            </Link>
          </div>
          <TaskLane title="Must Accomplish" tasks={must} />
          <TaskLane title="Should Accomplish" tasks={should} />
          <TaskLane title="Scheduled today" tasks={scheduled} />
          <TaskLane title="Overdue" tasks={overdue} tone="danger" />
          <section className="mt-8">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-xl font-bold text-slate-950">Habits</h2>
              <Link
                className="text-sm font-semibold text-[var(--accent)] hover:underline"
                href="/habits"
              >
                Manage
              </Link>
            </div>
            <div className="mt-3 grid gap-3">
              {eligibleHabits.map((habit) => {
                const complete = habit.completions.length > 0;
                return (
                  <article
                    key={habit.id}
                    className="flex items-center justify-between gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {habit.icon && (
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                          <HabitIcon name={habit.icon} />
                        </span>
                      )}
                      <div className="min-w-0">
                        <h3 className="truncate text-lg font-bold text-slate-950">
                          {habit.name}
                        </h3>
                        <p className="mt-1 text-sm text-slate-600">
                          {habitScheduleText(habit)}
                        </p>
                      </div>
                    </div>
                    <form action={complete ? undoHabitCompletion : completeHabit}>
                      <input type="hidden" name="id" value={habit.id} />
                      <button
                        className={
                          complete
                            ? "min-h-11 rounded-xl border border-slate-300 px-4 font-semibold text-slate-700 hover:bg-slate-100"
                            : "btn-primary"
                        }
                      >
                        {complete ? "Undo" : "Complete"}
                      </button>
                    </form>
                  </article>
                );
              })}
              {eligibleHabits.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
                  <p className="font-semibold text-slate-950">
                    No habits scheduled for today.
                  </p>
                  <Link
                    className="mt-3 inline-block font-semibold text-[var(--accent)] hover:underline"
                    href="/habits"
                  >
                    Create a habit
                  </Link>
                </div>
              )}
            </div>
          </section>
        </section>
      </div>
    </main>
  );
}
