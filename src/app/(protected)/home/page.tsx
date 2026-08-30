import Link from "next/link";
import { Check, ChevronDown, Plus } from "lucide-react";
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
    <article className="flex min-h-14 items-center gap-3 py-2">
      <form action={complete ? reopenTask : completeTask} className="shrink-0">
        <input type="hidden" name="id" value={task.id} />
        <button
          aria-label={complete ? `Reopen ${task.title}` : `Complete ${task.title}`}
          aria-pressed={complete}
          className={`grid size-11 place-items-center rounded-full transition-colors ${
            complete
              ? "text-white"
              : "text-[var(--accent)] hover:bg-[var(--accent-soft)]"
          }`}
        >
          <span
            className={
              complete
                ? "grid size-7 place-items-center rounded-full bg-[var(--accent)]"
                : "size-7 rounded-full border-2 border-current"
            }
            aria-hidden="true"
          >
            {complete && <Check size={17} strokeWidth={3} />}
          </span>
        </button>
      </form>
      <div className="min-w-0 flex-1">
        <h3
          className={`font-semibold ${
            complete ? "text-slate-500 line-through" : "text-slate-950"
          }`}
        >
          {task.title}
        </h3>
        {task.scheduledTime && (
          <p className="mt-0.5 text-sm text-[var(--muted)]">{task.scheduledTime}</p>
        )}
      </div>
    </article>
  );
}

function TaskGroup({ title, tasks }: { title: string; tasks: TodayTask[] }) {
  const activeTasks = tasks.filter((task) => !task.completedAt);
  if (!activeTasks.length) return null;

  return (
    <section>
      <h3 className="mb-1 text-xs font-bold tracking-[0.08em] text-[var(--muted)] uppercase">
        {title}
      </h3>
      <div className="divide-y divide-[var(--border)]">
        {activeTasks.map((task) => (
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
  const completedHabits = eligibleHabits.filter(
    (habit) => habit.completions.length > 0,
  ).length;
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
  const todayTasks = [...must, ...should, ...scheduled, ...overdue];
  const completedTasks = todayTasks.filter((task) => task.completedAt);
  const activeTasks = todayTasks.length - completedTasks.length;
  const dateLabel = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${today}T12:00:00.000Z`));

  return (
    <main className="page-shell">
      <div className="page-inner">
        <header className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-sm font-semibold text-[var(--muted)]">{dateLabel}</p>
            <h1 className="display-title mt-1">Today</h1>
          </div>
          <Link href="/tasks" className="btn-primary">
            <Plus aria-hidden="true" size={19} />
            Add task
          </Link>
        </header>

        <div className="mt-8 grid items-start gap-6 min-[1180px]:grid-cols-[minmax(0,2.15fr)_minmax(17rem,1fr)]">
          <section
            className="surface-card min-h-[32rem] p-5 sm:p-7"
            aria-labelledby="today-tasks-title"
          >
            <div className="flex items-baseline justify-between gap-4 border-b border-[var(--border)] pb-5">
              <div>
                <h2 id="today-tasks-title" className="text-xl font-bold text-slate-950">
                  Today&apos;s tasks
                </h2>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {activeTasks === 0
                    ? "Everything is clear."
                    : `${activeTasks} ${activeTasks === 1 ? "task" : "tasks"} remaining`}
                </p>
              </div>
              <Link
                href="/plan"
                className="text-sm font-semibold text-[var(--accent)] hover:underline"
              >
                Edit plan
              </Link>
            </div>

            <div className="mt-6 grid gap-6">
              <TaskGroup title="Must accomplish" tasks={must} />
              <TaskGroup title="Should accomplish" tasks={should} />
              <TaskGroup title="Scheduled today" tasks={scheduled} />
              <TaskGroup title="Overdue" tasks={overdue} />
              {activeTasks === 0 && (
                <div className="rounded-2xl bg-[var(--surface-subtle)] px-5 py-10 text-center">
                  <p className="font-semibold text-slate-950">
                    No active tasks for today.
                  </p>
                  <Link
                    href="/tasks"
                    className="mt-2 inline-block text-sm font-semibold text-[var(--accent)] hover:underline"
                  >
                    Add a task
                  </Link>
                </div>
              )}
            </div>

            <Link
              href="/tasks"
              className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-xl px-2 font-semibold text-[var(--accent)] hover:bg-[var(--accent-soft)]"
            >
              <Plus aria-hidden="true" size={19} />
              Add a task
            </Link>

            <details className="group mt-5 border-t border-[var(--border)] pt-5">
              <summary className="flex min-h-11 cursor-pointer list-none items-center font-semibold text-slate-700">
                <ChevronDown
                  aria-hidden="true"
                  size={20}
                  className="mr-2 shrink-0 -rotate-90 transition-transform group-open:rotate-0"
                />
                Completed · {completedTasks.length}
              </summary>
              <div className="mt-2 divide-y divide-[var(--border)]">
                {completedTasks.map((task) => (
                  <TaskRow key={task.id} task={task} />
                ))}
              </div>
            </details>
          </section>

          <aside className="grid gap-6" aria-label="Today's supporting information">
            <section
              className="surface-card p-5 sm:p-6"
              aria-labelledby="today-habits-title"
            >
              <div className="flex items-baseline justify-between gap-3">
                <h2
                  id="today-habits-title"
                  className="text-lg font-bold text-slate-950"
                >
                  Today&apos;s habits
                </h2>
                <Link
                  href="/habits"
                  className="text-sm font-semibold text-[var(--accent)] hover:underline"
                >
                  Manage
                </Link>
              </div>
              <div className="mt-4 divide-y divide-[var(--border)]">
                {eligibleHabits.map((habit) => {
                  const complete = habit.completions.length > 0;
                  return (
                    <article
                      key={habit.id}
                      className="flex min-h-16 items-center gap-3 py-2"
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                        <HabitIcon name={habit.icon} size={19} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-semibold text-slate-950">
                          {habit.name}
                        </h3>
                        <p className="truncate text-xs text-[var(--muted)]">
                          {habitScheduleText(habit)}
                        </p>
                      </div>
                      <form action={complete ? undoHabitCompletion : completeHabit}>
                        <input type="hidden" name="id" value={habit.id} />
                        <button
                          aria-label={
                            complete ? `Undo ${habit.name}` : `Complete ${habit.name}`
                          }
                          aria-pressed={complete}
                          className={`grid size-11 place-items-center rounded-full ${
                            complete
                              ? "text-white"
                              : "text-[var(--accent)] hover:bg-[var(--accent-soft)]"
                          }`}
                        >
                          <span
                            className={
                              complete
                                ? "grid size-7 place-items-center rounded-full bg-[var(--accent)]"
                                : "size-7 rounded-full border-2 border-current"
                            }
                            aria-hidden="true"
                          >
                            {complete && <Check size={17} strokeWidth={3} />}
                          </span>
                        </button>
                      </form>
                    </article>
                  );
                })}
                {eligibleHabits.length === 0 && (
                  <p className="py-6 text-sm text-[var(--muted)]">
                    No habits scheduled for today.
                  </p>
                )}
              </div>
              <div className="mt-4 border-t border-[var(--border)] pt-4">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-semibold text-slate-700">
                    {completedHabits} of {eligibleHabits.length} complete
                  </span>
                  <span className="text-[var(--muted)]">
                    {eligibleHabits.length
                      ? `${Math.round(
                          (completedHabits / eligibleHabits.length) * 100,
                        )}%`
                      : "0%"}
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                  <div
                    className="h-full rounded-full bg-[var(--accent)]"
                    style={{
                      width: eligibleHabits.length
                        ? `${(completedHabits / eligibleHabits.length) * 100}%`
                        : "0%",
                    }}
                  />
                </div>
              </div>
            </section>

            <Link
              href="/weight"
              className="surface-card block p-5 transition-colors hover:border-[var(--accent)] sm:p-6"
              aria-label="View weight tracking"
            >
              <h2 className="text-lg font-bold text-slate-950">Weight</h2>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
                {latestWeight === null ? "No entries" : `${latestWeight.toFixed(2)} kg`}
              </p>
              <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[var(--border)] pt-4">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[var(--muted)] uppercase">
                    7-day avg
                  </p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {sevenDayWeight === null ? "—" : `${sevenDayWeight.toFixed(2)} kg`}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[var(--muted)] uppercase">
                    Goal
                  </p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {weightGoal === null ? "Not set" : `${weightGoal.toFixed(2)} kg`}
                  </p>
                </div>
              </div>
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
