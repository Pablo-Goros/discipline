export function habitScheduleText(habit: {
  scheduleKind: "DAILY" | "WEEKLY" | "MONTHLY";
  weekdays: number[];
  dayOfMonth: number | null;
}) {
  if (habit.scheduleKind === "DAILY") return "Every day";
  if (habit.scheduleKind === "MONTHLY") return `Monthly on day ${habit.dayOfMonth}`;
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return habit.weekdays
    .map((day) => labels[day - 1])
    .filter(Boolean)
    .join(", ");
}
