"use client";

import { useState } from "react";
import { Check, ChevronDown, MoreHorizontal } from "lucide-react";
import { completeTask, deleteTask, reopenTask, updateTask } from "@/app/actions/tasks";
import { FormDialog } from "@/components/forms/form-dialog";
import { TaskFields } from "@/components/tasks/task-fields";

export type TaskListTask = {
  completed: boolean;
  id: string;
  overdue: boolean;
  scheduledFor: string | null;
  scheduledTime: string | null;
  title: string;
};

function taskLabel(task: TaskListTask) {
  if (!task.scheduledFor) return null;
  return `${task.overdue && !task.completed ? "Overdue · " : ""}${task.scheduledFor}${
    task.scheduledTime ? ` at ${task.scheduledTime}` : ""
  }`;
}

function TaskRow({
  task,
  onToggle,
}: {
  task: TaskListTask;
  onToggle: (task: TaskListTask) => void;
}) {
  const label = taskLabel(task);
  return (
    <article className="group relative flex min-h-14 items-center gap-3 rounded-xl px-1 transition-colors hover:bg-[var(--accent-soft)]">
      <button
        type="button"
        aria-label={
          task.completed
            ? `Undo completion for ${task.title}`
            : `Complete ${task.title}`
        }
        aria-pressed={task.completed}
        className="absolute inset-0 rounded-xl"
        onClick={() => onToggle(task)}
      />
      <span
        className={`pointer-events-none relative z-10 grid size-11 shrink-0 place-items-center ${
          task.completed ? "text-white" : "text-[var(--accent)]"
        }`}
        aria-hidden="true"
      >
        <span
          className={
            task.completed
              ? "grid size-7 place-items-center rounded-full bg-[var(--accent)]"
              : "size-7 rounded-full border-2 border-current"
          }
        >
          {task.completed && <Check size={17} strokeWidth={3} />}
        </span>
      </span>
      <div className="pointer-events-none relative z-10 min-w-0 flex-1 py-3">
        <h3
          className={`font-semibold transition-[color,opacity,text-decoration-color] duration-300 ${
            task.completed ? "text-slate-500 opacity-65 line-through" : "text-slate-950"
          }`}
        >
          {task.title}
        </h3>
        {label && (
          <p
            className={`mt-0.5 text-sm ${
              task.overdue && !task.completed
                ? "font-semibold text-red-700"
                : "text-slate-600"
            }`}
          >
            {label}
          </p>
        )}
      </div>
      <div className="relative z-10 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100 max-sm:opacity-100">
        <FormDialog
          action={updateTask}
          title="Edit task"
          description="Update this task's details."
          destructiveAction={deleteTask}
          destructiveLabel="Delete task"
          submitLabel="Save changes"
          triggerLabel={`Edit ${task.title}`}
          trigger={<MoreHorizontal aria-hidden="true" size={20} />}
          triggerClassName="grid size-11 place-items-center rounded-xl text-slate-600 hover:text-[var(--accent)]"
        >
          <input type="hidden" name="id" value={task.id} />
          <TaskFields task={task} />
        </FormDialog>
      </div>
    </article>
  );
}

export function TaskList({ tasks }: { tasks: TaskListTask[] }) {
  const [items, setItems] = useState(tasks);
  const [settling, setSettling] = useState<Map<string, boolean>>(new Map());

  function toggle(task: TaskListTask) {
    if (settling.has(task.id)) return;
    const wasCompleted = task.completed;
    setItems((current) =>
      current.map((item) =>
        item.id === task.id ? { ...item, completed: !wasCompleted } : item,
      ),
    );
    setSettling((current) => new Map(current).set(task.id, wasCompleted));

    window.setTimeout(async () => {
      setSettling((current) => {
        const next = new Map(current);
        next.delete(task.id);
        return next;
      });
      const formData = new FormData();
      formData.set("id", task.id);
      try {
        await (wasCompleted ? reopenTask : completeTask)(formData);
      } catch {
        setItems((current) =>
          current.map((item) =>
            item.id === task.id ? { ...item, completed: wasCompleted } : item,
          ),
        );
      }
    }, 700);
  }

  const displayCompleted = (task: TaskListTask) =>
    settling.get(task.id) ?? task.completed;
  const active = items.filter((task) => !displayCompleted(task));
  const overdue = active.filter((task) => task.overdue);
  const scheduled = active.filter((task) => task.scheduledFor && !task.overdue);
  const backburner = active.filter((task) => !task.scheduledFor);
  const completed = items.filter((task) => displayCompleted(task));
  const sections = [
    ["Overdue", overdue],
    ["Scheduled", scheduled],
    ["Backburner", backburner],
  ] as const;

  return (
    <div className="mt-8 grid gap-8">
      {sections.map(([title, sectionTasks]) => (
        <section key={title}>
          <h2
            className={`text-lg font-bold ${title === "Overdue" ? "text-red-800" : "text-slate-950"}`}
          >
            {title}{" "}
            <span className="text-sm font-medium text-slate-500">
              ({sectionTasks.length})
            </span>
          </h2>
          <div className="mt-3 divide-y divide-[var(--border)]">
            {sectionTasks.map((task) => (
              <TaskRow key={task.id} task={task} onToggle={toggle} />
            ))}
            {sectionTasks.length === 0 && (
              <p className="py-3 text-sm text-slate-600">Nothing here.</p>
            )}
          </div>
        </section>
      ))}
      <details className="group">
        <summary className="flex min-h-11 cursor-pointer list-none items-center text-lg font-bold text-slate-950">
          <ChevronDown
            aria-hidden="true"
            size={20}
            className="mr-2 shrink-0 -rotate-90 transition-transform group-open:rotate-0"
          />
          <span>Completed · {completed.length}</span>
        </summary>
        <div className="mt-3 divide-y divide-[var(--border)]">
          {completed.map((task) => (
            <TaskRow key={task.id} task={task} onToggle={toggle} />
          ))}
        </div>
      </details>
    </div>
  );
}
