export type TaskState = {
  scheduledFor: string | null;
  completedAt: Date | null;
  deletedAt: Date | null;
};

export function dateForTaskDatabase(localDate: string | null): Date | null {
  return localDate ? new Date(`${localDate}T00:00:00.000Z`) : null;
}

export function isTaskOverdue(task: TaskState, today: string): boolean {
  return Boolean(
    task.scheduledFor &&
    task.scheduledFor < today &&
    !task.completedAt &&
    !task.deletedAt,
  );
}
