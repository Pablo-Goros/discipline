export type WeightPoint = { recordedOn: string; weightKg: number };

export function addDays(date: string, days: number) {
  const value = new Date(`${date}T00:00:00.000Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

export function inclusiveAverage(entries: WeightPoint[], end: string, days: number) {
  const start = addDays(end, -(days - 1));
  const values = entries.filter(
    (entry) => entry.recordedOn >= start && entry.recordedOn <= end,
  );
  return values.length
    ? values.reduce((sum, entry) => sum + entry.weightKg, 0) / values.length
    : null;
}

export function rollingAverages(entries: WeightPoint[], days = 7) {
  return entries.map((entry) => ({
    ...entry,
    rollingAverage: inclusiveAverage(entries, entry.recordedOn, days),
  }));
}

export function entryChanges(entries: WeightPoint[]) {
  return entries.map((entry, index) => ({
    ...entry,
    change: index ? entry.weightKg - entries[index - 1]!.weightKg : null,
  }));
}

export function rangeStart(today: string, range: "3m" | "6m" | "1y" | "all") {
  if (range === "all") return null;
  const date = new Date(`${today}T00:00:00.000Z`);
  date.setUTCMonth(date.getUTCMonth() - (range === "3m" ? 3 : range === "6m" ? 6 : 12));
  return date.toISOString().slice(0, 10);
}

export function weeklyAverages(entries: WeightPoint[], today: string, weeks = 7) {
  const current = new Date(`${today}T00:00:00.000Z`);
  const day = current.getUTCDay() || 7;
  current.setUTCDate(current.getUTCDate() - day + 1);
  return Array.from({ length: weeks }, (_, index) => {
    const monday = new Date(current);
    monday.setUTCDate(monday.getUTCDate() - (weeks - index - 1) * 7);
    const start = monday.toISOString().slice(0, 10);
    const end = addDays(start, 6);
    const values = entries.filter(
      (entry) => entry.recordedOn >= start && entry.recordedOn <= end,
    );
    return {
      weekOf: start,
      average: values.length
        ? values.reduce((sum, entry) => sum + entry.weightKg, 0) / values.length
        : null,
    };
  });
}
