import { z } from "zod";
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

export const workoutChangesSchema = z.object({
  trainingOn: z.string().min(1),
  exercises: z
    .array(
      z.object({
        id: z.string().min(1),
        sets: z
          .array(
            z.object({
              value: z
                .union([
                  z.string().regex(/^\d+$/, "Enter a positive whole number."),
                  z.number(),
                ])
                .pipe(z.coerce.number<string | number>().int().min(1).max(2147483647)),
              weightKg: z.preprocess(
                (value) =>
                  value === "" || value === undefined || value === null ? 0 : value,
                z
                  .union([
                    z
                      .string()
                      .regex(
                        /^\d+(\.\d{1,2})?$/,
                        "Use nonnegative kilograms with at most two decimal places.",
                      ),
                    z.number(),
                  ])
                  .pipe(
                    z.coerce
                      .number<string | number>()
                      .min(0)
                      .max(9999999.99)
                      .refine(
                        (value) =>
                          Math.abs(value * 100 - Math.round(value * 100)) < 0.000001,
                        "Use at most two decimal places.",
                      ),
                  ),
              ),
            }),
          )
          .max(1000),
      }),
    )
    .max(100),
});

export type WorkoutEditorData = {
  id: string;
  revision: number;
  trainingOn: string;
  exercises: {
    id: string;
    name: string;
    measurement: "REPETITIONS" | "SECONDS";
    sets: { value: string; weightKg: string }[];
  }[];
};
export type WorkoutSaveResult =
  | { status: "saved"; workout: WorkoutEditorData }
  | { status: "conflict"; workout: WorkoutEditorData }
  | { status: "invalid" | "failed" | "unavailable"; message: string };

export const completedWorkoutChangesSchema = workoutChangesSchema.refine(
  (data) => data.exercises.some((exercise) => exercise.sets.length > 0),
  "A completed workout must retain at least one valid set.",
);
