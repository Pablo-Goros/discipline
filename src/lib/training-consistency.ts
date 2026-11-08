import { addScheduleDays, scheduleDate } from "@/lib/training-schedule";

export function trainingWeekStart(date: string): string {
  const weekday = scheduleDate(date).getUTCDay();
  return addScheduleDays(date, -((weekday + 6) % 7));
}

export type TrainingGoalValue = { effectiveWeek: string; target: number };

/** Inputs are authoritative completed-workout dates, one entry per session, never planned dates. */
export function summarizeTrainingWeeks(
  today: string,
  completedDates: readonly string[],
  goals: readonly TrainingGoalValue[],
): { week: string; completed: number; goal: number | null }[] {
  const currentWeek = trainingWeekStart(today);
  const counts = new Map<string, number>();
  for (const date of completedDates) {
    const week = trainingWeekStart(date);
    counts.set(week, (counts.get(week) ?? 0) + 1);
  }
  const orderedGoals = [...goals].sort((a, b) =>
    a.effectiveWeek.localeCompare(b.effectiveWeek),
  );
  const firstWeek = [
    currentWeek,
    ...counts.keys(),
    ...orderedGoals.map((goal) => goal.effectiveWeek),
  ].sort()[0]!;
  const result: { week: string; completed: number; goal: number | null }[] = [];
  let goalIndex = 0;
  let goal: number | null = null;
  for (let week = firstWeek; week <= currentWeek; week = addScheduleDays(week, 7)) {
    while (orderedGoals[goalIndex] && orderedGoals[goalIndex]!.effectiveWeek <= week) {
      goal = orderedGoals[goalIndex]!.target;
      goalIndex++;
    }
    result.push({ week, completed: counts.get(week) ?? 0, goal });
  }
  return result;
}
