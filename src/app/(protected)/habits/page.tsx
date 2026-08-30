import { completeHabit, createHabit, undoHabitCompletion } from "@/app/actions/habits";
import { FormDialog } from "@/components/forms/form-dialog";
import { HabitActions } from "@/components/habits/habit-actions";
import { HabitFields } from "@/components/habits/habit-fields";
import { HabitIcon } from "@/components/habits/habit-icons";
import { habitScheduleText } from "@/components/habits/habit-schedule";
import { isHabitEligibleOn } from "@/lib/habits";
import { prisma } from "@/lib/prisma";
import { requireOnboardedUser } from "@/lib/session";
import { localCalendarDate } from "@/lib/timezone";
import { CalendarDays, Check } from "lucide-react";

type HabitWithCompletions = {
  id: string;
  name: string;
  icon: string | null;
  scheduleKind: "DAILY" | "WEEKLY" | "MONTHLY";
  weekdays: number[];
  dayOfMonth: number | null;
  createdOn: Date;
  completions: { completedOn: Date }[];
};

function calendarDays(start: string, end: string) {
  const days: string[] = [];
  const cursor = new Date(`${start}T00:00:00.000Z`);
  const last = new Date(`${end}T00:00:00.000Z`);
  while (cursor <= last) {
    days.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
}
function shiftDate(date: string, amount: number) {
  const result = new Date(`${date}T00:00:00.000Z`);
  result.setUTCDate(result.getUTCDate() + amount);
  return result.toISOString().slice(0, 10);
}
function monthBounds(date: string, offset = 0) {
  const result = new Date(`${date.slice(0, 7)}-01T00:00:00.000Z`);
  result.setUTCMonth(result.getUTCMonth() + offset);
  const start = result.toISOString().slice(0, 10);
  result.setUTCMonth(result.getUTCMonth() + 1);
  result.setUTCDate(0);
  return { start, end: result.toISOString().slice(0, 10) };
}
function dateRangeLabel(start: string, end: string) {
  const format = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
  return `${format.format(new Date(`${start}T12:00:00.000Z`))} – ${format.format(new Date(`${end}T12:00:00.000Z`))}`;
}
function completions(habit: HabitWithCompletions) {
  return new Set(
    habit.completions.map((item) => item.completedOn.toISOString().slice(0, 10)),
  );
}
function eligible(habit: HabitWithCompletions, date: string) {
  return isHabitEligibleOn(
    { ...habit, createdOn: habit.createdOn.toISOString().slice(0, 10) },
    date,
  );
}

function SummaryRow({
  label,
  start,
  end,
  habits,
}: {
  label: string;
  start: string;
  end: string;
  habits: HabitWithCompletions[];
}) {
  const days = calendarDays(start, end);
  const possible = habits.reduce(
    (count, habit) => count + days.filter((day) => eligible(habit, day)).length,
    0,
  );
  const completed = habits.reduce((count, habit) => {
    const done = completions(habit);
    return count + days.filter((day) => eligible(habit, day) && done.has(day)).length;
  }, 0);
  const percentage = possible ? Math.round((completed / possible) * 100) : 0;
  return (
    <div className="flex items-center gap-3 border-b border-[var(--border)] py-5 last:border-0 last:pb-0">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
        <CalendarDays aria-hidden="true" size={20} />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold text-slate-950">{label}</h3>
        <p className="mt-0.5 text-sm text-[var(--muted)]">
          {dateRangeLabel(start, end)}
        </p>
      </div>
      <div className="text-right">
        <p className="font-[var(--font-serif)] text-4xl leading-none text-slate-950">
          {percentage}%
        </p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {completed} of {possible}
        </p>
      </div>
    </div>
  );
}

export default async function HabitsPage() {
  const user = await requireOnboardedUser();
  const timezone = user.timezone;
  if (!timezone) throw new Error("Confirm a timezone before viewing habits.");
  const today = localCalendarDate(timezone);
  const historyStart = shiftDate(today, -90);
  const habits = (await prisma.habit.findMany({
    where: { userId: user.id },
    include: {
      completions: {
        where: { completedOn: { gte: new Date(`${historyStart}T00:00:00.000Z`) } },
        orderBy: { completedOn: "desc" },
      },
    },
    orderBy: { createdAt: "asc" },
  })) as HabitWithCompletions[];
  const heatmapDays = calendarDays(historyStart, today);
  const todayHabits = habits.filter((habit) => eligible(habit, today));
  const todayComplete = todayHabits.filter((habit) =>
    completions(habit).has(today),
  ).length;
  const thisMonth = monthBounds(today);
  const lastMonth = monthBounds(today, -1);
  const thisWeekStart = shiftDate(today, -6);
  const dateLabel = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${today}T12:00:00.000Z`));
  return (
    <main className="page-shell">
      <div className="page-inner">
        <header className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-sm font-semibold text-[var(--muted)]">{dateLabel}</p>
            <h1 className="display-title mt-1">Habits</h1>
          </div>
          <FormDialog
            action={createHabit}
            title="New habit"
            description="Choose a name, icon, and schedule for your habit."
            submitLabel="Create habit"
            triggerLabel="Add habit"
          >
            <HabitFields />
          </FormDialog>
        </header>
        <div className="mt-8 grid items-start gap-6 min-[1080px]:grid-cols-[minmax(0,2.1fr)_minmax(19rem,1fr)]">
          <section
            className="surface-card overflow-hidden"
            aria-labelledby="today-habits-title"
          >
            <div className="flex items-center justify-between gap-4 px-5 pt-5 sm:px-7 sm:pt-6">
              <h2
                id="today-habits-title"
                className="font-[var(--font-serif)] text-2xl text-slate-950"
              >
                Today&apos;s habits
              </h2>
              <p className="text-sm font-medium text-[var(--muted)]">
                {todayComplete} of {todayHabits.length} complete
              </p>
            </div>
            <div className="mt-4 divide-y divide-[var(--border)] px-5 sm:px-7">
              {todayHabits.map((habit) => {
                const complete = completions(habit).has(today);
                return (
                  <article
                    key={habit.id}
                    className="flex min-h-16 items-center gap-3 py-2"
                  >
                    <form
                      action={complete ? undoHabitCompletion : completeHabit}
                      className="shrink-0"
                    >
                      <input type="hidden" name="id" value={habit.id} />
                      <button
                        aria-label={
                          complete ? `Undo ${habit.name}` : `Complete ${habit.name}`
                        }
                        aria-pressed={complete}
                        className={`grid size-11 place-items-center rounded-full ${complete ? "text-white" : "text-[var(--accent)] hover:bg-[var(--accent-soft)]"}`}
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
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                      <HabitIcon name={habit.icon} size={21} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3
                        className={`truncate font-semibold ${complete ? "text-[var(--muted)] line-through" : "text-slate-950"}`}
                      >
                        {habit.name}
                      </h3>
                      <p className="mt-0.5 text-sm text-[var(--muted)]">
                        {habitScheduleText(habit)}
                      </p>
                    </div>
                    <HabitActions habit={habit} />
                  </article>
                );
              })}
              {todayHabits.length === 0 && (
                <p className="py-10 text-center text-sm text-[var(--muted)]">
                  No habits are scheduled for today.
                </p>
              )}
            </div>
          </section>
          <aside className="surface-card p-5 sm:p-6" aria-labelledby="overview-title">
            <h2
              id="overview-title"
              className="font-[var(--font-serif)] text-2xl text-slate-950"
            >
              Overview
            </h2>
            <div className="mt-4">
              <SummaryRow
                label="This week"
                start={thisWeekStart}
                end={today}
                habits={habits}
              />
              <SummaryRow label="This month" {...thisMonth} habits={habits} />
              <SummaryRow label="Last month" {...lastMonth} habits={habits} />
            </div>
          </aside>
        </div>
        <section
          className="surface-card mt-6 p-5 sm:p-7"
          aria-labelledby="consistency-title"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2
                id="consistency-title"
                className="font-[var(--font-serif)] text-2xl text-slate-950"
              >
                Consistency
              </h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Daily habit completion over the last 13 weeks. Darker days reflect more
                habits completed.
              </p>
            </div>
            <span className="rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm font-medium text-slate-700">
              Last 13 weeks
            </span>
          </div>
          <div className="mt-6 overflow-x-auto pb-2">
            <div
              className="grid min-w-[38rem] grid-flow-col grid-rows-7 gap-1.5"
              aria-label="Habit completion consistency over the last 13 weeks"
            >
              {heatmapDays.map((day) => {
                const scheduled = habits.filter((habit) => eligible(habit, day));
                const done = scheduled.filter((habit) =>
                  completions(habit).has(day),
                ).length;
                const ratio = scheduled.length ? done / scheduled.length : 0;
                const color =
                  ratio === 0
                    ? "bg-[var(--surface-subtle)]"
                    : ratio < 0.34
                      ? "bg-[#f3cbc6]"
                      : ratio < 0.67
                        ? "bg-[#df8d85]"
                        : "bg-[var(--accent)]";
                return (
                  <span
                    key={day}
                    title={`${day}: ${done} of ${scheduled.length} habits complete`}
                    className={`size-4 rounded-[4px] ${color}`}
                  />
                );
              })}
            </div>
          </div>
          <div
            className="mt-3 flex items-center gap-2 text-xs text-[var(--muted)]"
            aria-hidden="true"
          >
            <span>Less</span>
            <span className="size-4 rounded-[4px] bg-[var(--surface-subtle)]" />
            <span className="size-4 rounded-[4px] bg-[#f3cbc6]" />
            <span className="size-4 rounded-[4px] bg-[#df8d85]" />
            <span className="size-4 rounded-[4px] bg-[var(--accent)]" />
            <span>More</span>
          </div>
        </section>
      </div>
    </main>
  );
}
