export type HabitSchedule = {
  scheduleKind: "DAILY" | "WEEKLY" | "MONTHLY";
  weekdays: number[];
  dayOfMonth: number | null;
  createdOn: string;
};

export function dateForDatabase(localDate: string): Date {
  return new Date(`${localDate}T00:00:00.000Z`);
}

function isoWeekday(localDate: string): number {
  const day = new Date(`${localDate}T00:00:00.000Z`).getUTCDay();
  return day === 0 ? 7 : day;
}

function dayOfMonth(localDate: string): number {
  return Number(localDate.slice(-2));
}

export function isHabitEligibleOn(habit: HabitSchedule, localDate: string): boolean {
  if (localDate < habit.createdOn) {
    return false;
  }

  if (habit.scheduleKind === "DAILY") {
    return true;
  }

  if (habit.scheduleKind === "WEEKLY") {
    return habit.weekdays.includes(isoWeekday(localDate));
  }

  return habit.dayOfMonth === dayOfMonth(localDate);
}
