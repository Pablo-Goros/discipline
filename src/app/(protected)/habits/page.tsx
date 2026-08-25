import Link from "next/link";
import { createHabit, deleteHabit, updateHabit } from "@/app/actions/habits";
import { HabitFields } from "@/components/habits/habit-fields";
import { habitScheduleText } from "@/components/habits/habit-schedule";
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
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      <Link
        className="text-sm font-semibold text-blue-700 hover:underline"
        href="/home"
      >
        ← Today
      </Link>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">Habits</h1>
      <form
        action={createHabit}
        className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6"
      >
        <h2 className="text-lg font-bold">New habit</h2>
        <div className="mt-4">
          <HabitFields />
        </div>
        <button className="mt-5 min-h-11 rounded-xl bg-blue-700 px-4 font-semibold text-white hover:bg-blue-800">
          Create habit
        </button>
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
              <span className="text-sm text-slate-600">{habitScheduleText(habit)}</span>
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
            <div className="mt-5 border-t border-slate-200 pt-4">
              <h3 className="font-semibold">Completion history</h3>
              <p className="mt-1 text-sm text-slate-600">
                {habit.completions.length
                  ? habit.completions
                      .map((completion) =>
                        completion.completedOn.toISOString().slice(0, 10),
                      )
                      .join(", ")
                  : "No completions in the last 90 days."}
              </p>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
