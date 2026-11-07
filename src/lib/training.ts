import { localCalendarDate } from "@/lib/timezone";

/** Validated actual training date, distinct from any scheduled date. */
export function trainingDate(
  value: unknown,
  timezone: string,
  now = new Date(),
): string {
  const today = localCalendarDate(timezone, now);
  if (value === undefined || value === null || value === "") return today;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    throw new Error("Choose a valid training date.");
  const date = new Date(`${value}T00:00:00.000Z`);
  if (
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value ||
    value < "0001-01-01"
  )
    throw new Error("Choose a real calendar date.");
  if (value > today) throw new Error("Training dates cannot be in the future.");
  return value;
}
