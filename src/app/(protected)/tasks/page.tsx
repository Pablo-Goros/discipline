import Link from "next/link";
import {
  completeTask,
  createTask,
  deleteTask,
  reopenTask,
  updateTask,
} from "@/app/actions/tasks";
import { TaskFields } from "@/components/tasks/task-fields";
import { prisma } from "@/lib/prisma";
import { requireOnboardedUser } from "@/lib/session";
import { isTaskOverdue } from "@/lib/tasks";
import { localCalendarDate } from "@/lib/timezone";

type TaskRecord = Awaited<ReturnType<typeof prisma.task.findMany>>[number];

function localDate(task: TaskRecord) {
  return task.scheduledFor?.toISOString().slice(0, 10) ?? null;
}

function TaskCard({ task, overdue = false }: { task: TaskRecord; overdue?: boolean }) {
  const completed = Boolean(task.completedAt);
  return (
    <article
      className={`rounded-2xl bg-white p-5 shadow-sm ring-1 ${overdue ? "ring-red-300" : "ring-slate-200"}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3
            className={`text-lg font-bold ${completed ? "text-slate-500 line-through" : "text-slate-950"}`}
          >
            {task.title}
          </h3>
          <p
            className={`mt-1 text-sm ${overdue ? "font-semibold text-red-700" : "text-slate-600"}`}
          >
            {overdue ? "Overdue · " : ""}
            {localDate(task) ?? "Backburner"}
            {task.scheduledTime ? ` at ${task.scheduledTime}` : ""}
          </p>
        </div>
        <form action={completed ? reopenTask : completeTask}>
          <input type="hidden" name="id" value={task.id} />
          <button
            className={
              completed
                ? "min-h-11 rounded-xl border border-slate-300 px-4 font-semibold text-slate-700 hover:bg-slate-100"
                : "min-h-11 rounded-xl bg-blue-700 px-4 font-semibold text-white hover:bg-blue-800"
            }
          >
            {completed ? "Reopen" : "Complete"}
          </button>
        </form>
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-semibold text-blue-700">
          Edit task
        </summary>
        <form action={updateTask} className="mt-4">
          <input type="hidden" name="id" value={task.id} />
          <TaskFields task={task} />
          <button className="mt-4 min-h-11 rounded-xl bg-slate-900 px-4 font-semibold text-white hover:bg-slate-800">
            Save changes
          </button>
        </form>
        <form action={deleteTask} className="mt-2">
          <input type="hidden" name="id" value={task.id} />
          <button className="min-h-11 font-semibold text-red-700 hover:underline">
            Delete task
          </button>
        </form>
      </details>
    </article>
  );
}

export default async function TasksPage() {
  const user = await requireOnboardedUser();
  const timezone = user.timezone;
  if (!timezone) throw new Error("Confirm a timezone before viewing tasks.");
  const today = localCalendarDate(timezone);
  const tasks = await prisma.task.findMany({
    where: { userId: user.id, deletedAt: null },
    orderBy: [{ completedAt: "asc" }, { scheduledFor: "asc" }, { createdAt: "asc" }],
  });
  const overdue = tasks.filter((task) =>
    isTaskOverdue({ ...task, scheduledFor: localDate(task) }, today),
  );
  const scheduled = tasks.filter(
    (task) =>
      task.scheduledFor &&
      !isTaskOverdue({ ...task, scheduledFor: localDate(task) }, today),
  );
  const backburner = tasks.filter((task) => !task.scheduledFor);
  const sections = [
    ["Overdue", overdue, true],
    ["Scheduled", scheduled, false],
    ["Backburner", backburner, false],
  ] as const;
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      <Link
        className="text-sm font-semibold text-blue-700 hover:underline"
        href="/home"
      >
        ← Today
      </Link>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">Tasks</h1>
      <p className="mt-2 text-slate-600">
        Capture it now, schedule it when ready, and keep overdue work visible.
      </p>
      <form
        action={createTask}
        className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6"
      >
        <h2 className="text-lg font-bold">New task</h2>
        <div className="mt-4">
          <TaskFields />
        </div>
        <button className="mt-5 min-h-11 rounded-xl bg-blue-700 px-4 font-semibold text-white hover:bg-blue-800">
          Add task
        </button>
      </form>
      <div className="mt-8 grid gap-8">
        {sections.map(([title, items, isOverdue]) => (
          <section key={title}>
            <h2
              className={`text-lg font-bold ${isOverdue ? "text-red-800" : "text-slate-950"}`}
            >
              {title}{" "}
              <span className="text-sm font-medium text-slate-500">
                ({items.length})
              </span>
            </h2>
            <div className="mt-3 grid gap-3">
              {items.map((task) => (
                <TaskCard key={task.id} task={task} overdue={isOverdue} />
              ))}
              {items.length === 0 && (
                <p className="rounded-xl bg-white px-4 py-3 text-sm text-slate-600 ring-1 ring-slate-200">
                  Nothing here.
                </p>
              )}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
