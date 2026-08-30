import { createTask } from "@/app/actions/tasks";
import { FormDialog } from "@/components/forms/form-dialog";
import { TaskFields } from "@/components/tasks/task-fields";
import { TaskList } from "@/components/tasks/task-list";
import { prisma } from "@/lib/prisma";
import { requireOnboardedUser } from "@/lib/session";
import { isTaskOverdue } from "@/lib/tasks";
import { localCalendarDate } from "@/lib/timezone";

type TaskRecord = Awaited<ReturnType<typeof prisma.task.findMany>>[number];

function localDate(task: TaskRecord) {
  return task.scheduledFor?.toISOString().slice(0, 10) ?? null;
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
  const listTasks = tasks.map((task) => ({
    id: task.id,
    title: task.title,
    scheduledFor: localDate(task),
    scheduledTime: task.scheduledTime,
    completed: Boolean(task.completedAt),
    overdue: isTaskOverdue({ ...task, scheduledFor: localDate(task) }, today),
  }));

  return (
    <main className="page-shell">
      <div className="page-inner max-w-4xl">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="display-title">Tasks</h1>
            <p className="mt-2 text-slate-600">
              Capture it now, schedule it when ready, and keep overdue work visible.
            </p>
          </div>
          <FormDialog
            action={createTask}
            title="New task"
            description="Capture a task now and optionally choose when to do it."
            submitLabel="Add task"
            triggerLabel="New task"
          >
            <TaskFields />
          </FormDialog>
        </header>
        <TaskList key={JSON.stringify(listTasks)} tasks={listTasks} />
      </div>
    </main>
  );
}
