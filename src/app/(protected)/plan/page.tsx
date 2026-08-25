import Link from "next/link";
import { saveDailyPlan } from "@/app/actions/plans";
import { prisma } from "@/lib/prisma";
import { requireOnboardedUser } from "@/lib/session";
import { localCalendarDate } from "@/lib/timezone";

function validDate(value: string | undefined, fallback: string) {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : fallback;
}

export default async function PlanPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const user = await requireOnboardedUser();
  const timezone = user.timezone;
  if (!timezone) throw new Error("Confirm a timezone before planning.");
  const params = await searchParams;
  const plannedFor = validDate(params.date, localCalendarDate(timezone));
  const plannedDate = new Date(`${plannedFor}T00:00:00.000Z`);
  const [tasks, plan] = await Promise.all([
    prisma.task.findMany({
      where: { userId: user.id, deletedAt: null, completedAt: null },
      orderBy: [{ scheduledFor: "asc" }, { createdAt: "asc" }],
    }),
    prisma.dailyPlan.findUnique({
      where: { userId_plannedFor: { userId: user.id, plannedFor: plannedDate } },
      include: { shouldTasks: { orderBy: { position: "asc" } } },
    }),
  ]);
  const shouldIds = new Set(plan?.shouldTasks.map((item) => item.taskId) ?? []);
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      <Link
        className="text-sm font-semibold text-blue-700 hover:underline"
        href="/home"
      >
        ← Today
      </Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">
            Daily plan
          </h1>
          <p className="mt-2 text-slate-600">
            Choose one Must and up to three Should tasks.
          </p>
        </div>
        <form action="/plan" className="flex items-end gap-2">
          <label className="grid gap-1 text-sm font-semibold">
            Date
            <input
              name="date"
              type="date"
              defaultValue={plannedFor}
              className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 font-normal"
            />
          </label>
          <button className="min-h-11 rounded-xl border border-slate-300 px-4 font-semibold hover:bg-slate-100">
            View
          </button>
        </form>
      </div>
      <form
        action={saveDailyPlan}
        className="mt-8 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6"
      >
        <input type="hidden" name="plannedFor" value={plannedFor} />
        <fieldset>
          <legend className="text-lg font-bold">Must Accomplish</legend>
          <p className="mt-1 text-sm text-slate-600">
            One focused priority, or leave it clear.
          </p>
          <div className="mt-3 grid gap-2">
            <label className="rounded-xl border border-slate-200 px-4 py-3 text-sm">
              <input
                type="radio"
                name="mustTaskId"
                value=""
                defaultChecked={!plan?.mustTaskId}
                className="mr-2"
              />
              No Must task
            </label>
            {tasks.map((task) => (
              <label
                key={task.id}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium"
              >
                <input
                  type="radio"
                  name="mustTaskId"
                  value={task.id}
                  defaultChecked={plan?.mustTaskId === task.id}
                  className="mr-2"
                />
                {task.title}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="mt-8">
          <legend className="text-lg font-bold">Should Accomplish</legend>
          <p className="mt-1 text-sm text-slate-600">
            Select up to three supporting tasks.
          </p>
          <div className="mt-3 grid gap-2">
            {tasks.map((task) => (
              <label
                key={task.id}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium"
              >
                <input
                  type="checkbox"
                  name="shouldTaskIds"
                  value={task.id}
                  defaultChecked={shouldIds.has(task.id)}
                  className="mr-2"
                />
                {task.title}
              </label>
            ))}
            {tasks.length === 0 && (
              <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                No active tasks. Create one in Tasks first.
              </p>
            )}
          </div>
        </fieldset>
        <button className="mt-8 min-h-11 rounded-xl bg-blue-700 px-5 font-semibold text-white hover:bg-blue-800">
          Save daily plan
        </button>
      </form>
    </main>
  );
}
