/** Date-only recurrence uses UTC arithmetic; account-local today is supplied by the caller. */
export function scheduleDate(value: string): Date {
  const date = new Date(`${value}T00:00:00.000Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  )
    throw new Error("Enter a real calendar date.");
  return date;
}

export function addScheduleDays(value: string, days: number): string {
  const date = scheduleDate(value);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Weekdays follow JS/SQL convention: Sunday=0, Monday=1. End is inclusive. */
export function recurringDates(
  start: string,
  end: string,
  weekdays: readonly number[],
): string[] {
  scheduleDate(end);
  if (weekdays.some((day) => !Number.isInteger(day) || day < 0 || day > 6))
    throw new Error("Choose valid weekdays.");
  const result: string[] = [];
  for (
    let date = scheduleDate(start);
    date.toISOString().slice(0, 10) <= end;
    date.setUTCDate(date.getUTCDate() + 1)
  ) {
    if (weekdays.includes(date.getUTCDay()))
      result.push(date.toISOString().slice(0, 10));
  }
  return result;
}

/** A moved occurrence occupies both its source identity and effective destination; skips retain their place. */
export function recurringDatesOutsideExceptions(
  dates: readonly string[],
  exceptions: readonly { originalDate: string; scheduledDate: string }[],
): string[] {
  const reserved = new Set(
    exceptions.flatMap((occurrence) => [
      occurrence.originalDate,
      occurrence.scheduledDate,
    ]),
  );
  return dates.filter((date) => !reserved.has(date));
}

export function scheduledWorkoutStatus(
  scheduledDate: string,
  today: string,
  state: {
    workoutStatus?: "DRAFT" | "COMPLETED";
    skipped?: boolean;
    archived?: boolean;
  },
) {
  if (state.workoutStatus === "COMPLETED") return "Completed";
  if (state.workoutStatus === "DRAFT") return "In progress";
  if (state.skipped) return "Skipped";
  if (state.archived) return "Archived routine";
  return scheduledDate < today ? "Missed" : "Planned";
}
