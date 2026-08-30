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
    <main className="page-shell">
      <div className="page-inner max-w-4xl">
        <Link
          className="text-sm font-semibold text-[var(--accent)] hover:underline"
          href="/home"
        >
          ← Today
        </Link>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="display-title">Daily plan</h1>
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
                className="field font-normal"
              />
            </label>
            <button className="btn-secondary">View</button>
          </form>
        </div>
        <form action={saveDailyPlan} className="surface-card mt-8 p-5 sm:p-6">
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
          <button className="btn-primary sticky bottom-20 mt-8 w-full sm:static sm:w-auto">
            Save daily plan
          </button>
        </form>
      </div>
    </main>
  );
}
