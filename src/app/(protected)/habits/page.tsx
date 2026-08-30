import Link from "next/link";
import { createHabit, deleteHabit, updateHabit } from "@/app/actions/habits";
import { HabitFields } from "@/components/habits/habit-fields";
import { habitScheduleText } from "@/components/habits/habit-schedule";
import { isHabitEligibleOn } from "@/lib/habits";
import { prisma } from "@/lib/prisma";
import { requireOnboardedUser } from "@/lib/session";
import { localCalendarDate } from "@/lib/timezone";

export default async function HabitsPage() {
  const user = await requireOnboardedUser();
  const timezone = user.timezone;
  if (!timezone) throw new Error("Confirm a timezone before viewing habits.");
  const since = new Date(`${localCalendarDate(timezone)}T00:00:00.000Z`);
  since.setUTCDate(since.getUTCDate() - 89);
  const habits = await prisma.habit.findMany({
    where: { userId: user.id },
    include: {
      completions: {
        where: { completedOn: { gte: since } },
        orderBy: { completedOn: "desc" },
      },
    },
    orderBy: { createdAt: "asc" },
  });
  const today = localCalendarDate(timezone);
  const days = Array.from({ length: 90 }, (_, index) => {
    const date = new Date(`${today}T00:00:00.000Z`);
    date.setUTCDate(date.getUTCDate() - (89 - index));
    return date.toISOString().slice(0, 10);
  });
  return (
    <main className="page-shell">
      <div className="page-inner max-w-4xl">
        <Link
          className="text-sm font-semibold text-[var(--accent)] hover:underline"
          href="/home"
        >
          ← Today
        </Link>
        <h1 className="display-title mt-3">Habits</h1>
        <form action={createHabit} className="surface-card mt-6 p-5 sm:p-6">
          <h2 className="text-lg font-bold">New habit</h2>
          <div className="mt-4">
            <HabitFields />
          </div>
          <button className="btn-primary mt-5">Create habit</button>
        </form>
        <section className="mt-8 grid gap-5">
          {habits.map((habit) => (
            <article
              key={habit.id}
              className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-xl font-bold">
                  {habit.icon ? `${habit.icon} ` : ""}
                  {habit.name}
                </h2>
                <span className="text-sm text-slate-600">
                  {habitScheduleText(habit)}
                </span>
              </div>
              <form action={updateHabit} className="mt-5">
                <input type="hidden" name="id" value={habit.id} />
                <HabitFields habit={habit} />
                <button className="mt-5 min-h-11 rounded-xl bg-slate-900 px-4 font-semibold text-white hover:bg-slate-800">
                  Save changes
                </button>
              </form>
              <form action={deleteHabit} className="mt-3">
                <input type="hidden" name="id" value={habit.id} />
                <button className="min-h-11 font-semibold text-red-700 hover:underline">
                  Delete habit
                </button>
              </form>
              {(() => {
                const completed = new Set(
                  habit.completions.map((item) =>
                    item.completedOn.toISOString().slice(0, 10),
                  ),
                );
                const eligible = days.filter((date) =>
                  isHabitEligibleOn(
                    { ...habit, createdOn: habit.createdOn.toISOString().slice(0, 10) },
                    date,
                  ),
                );
                const percent = eligible.length
                  ? Math.round(
                      (eligible.filter((date) => completed.has(date)).length /
                        eligible.length) *
                        100,
                    )
                  : 0;
                return (
                  <div className="mt-5 border-t border-[var(--border)] pt-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-semibold">90-day consistency</h3>
                      <span className="text-sm font-semibold text-[var(--accent)]">
                        {percent}% of scheduled days
                      </span>
                    </div>
                    <div
                      className="mt-3 grid grid-flow-col grid-rows-7 justify-start gap-1 overflow-x-auto pb-2"
                      aria-label={`${habit.name}: ${percent}% completion across eligible days`}
                    >
                      {days.map((date) => {
                        const scheduled = eligible.includes(date);
                        const done = completed.has(date);
                        return (
                          <span
                            key={date}
                            title={`${date}: ${!scheduled ? "not scheduled" : done ? "complete" : "incomplete"}`}
                            className={`size-3 rounded-[3px] ${!scheduled ? "bg-[var(--surface-subtle)]" : done ? "bg-[var(--accent-bright)]" : "border border-[var(--border)] bg-white"}`}
                          />
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
