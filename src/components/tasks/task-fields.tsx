type TaskFieldsProps = {
  task?: {
    title: string;
    scheduledFor: Date | string | null;
    scheduledTime: string | null;
  };
};

function dateValue(date: Date | string | null | undefined) {
  if (!date) return undefined;
  return typeof date === "string" ? date : date.toISOString().slice(0, 10);
}

export function TaskFields({ task }: TaskFieldsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-[1fr_auto_auto]">
      <label className="grid gap-1.5 text-sm font-semibold text-slate-800">
        Task
        <input
          name="title"
          required
          maxLength={200}
          defaultValue={task?.title}
          placeholder="What needs doing?"
          className="field font-normal"
        />
      </label>
      <label className="grid gap-1.5 text-sm font-semibold text-slate-800">
        Date
        <input
          name="scheduledFor"
          type="date"
          defaultValue={dateValue(task?.scheduledFor)}
          className="field font-normal"
        />
      </label>
      <label className="grid gap-1.5 text-sm font-semibold text-slate-800">
        Time
        <input
          name="scheduledTime"
          type="time"
          defaultValue={task?.scheduledTime ?? ""}
          className="field font-normal"
        />
      </label>
    </div>
  );
}
