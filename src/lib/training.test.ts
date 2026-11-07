import { describe, expect, it } from "vitest";
import { trainingDate } from "./training";

describe("workout training date", () => {
  it("uses the account-local day and rejects impossible and future dates", () => {
    const now = new Date("2026-11-08T01:00:00Z");
    expect(trainingDate(undefined, "America/Argentina/Buenos_Aires", now)).toBe(
      "2026-11-07",
    );
    expect(trainingDate("2024-02-29", "America/Argentina/Buenos_Aires", now)).toBe(
      "2024-02-29",
    );
    expect(() =>
      trainingDate("2025-02-29", "America/Argentina/Buenos_Aires", now),
    ).toThrow();
    expect(() =>
      trainingDate("2026-11-08", "America/Argentina/Buenos_Aires", now),
    ).toThrow();
  });
});

it("validates actual sets without turning blanks or fractional counts into efforts", async () => {
  const { workoutChangesSchema } = await import("./training");
  const payload = (value: string, weightKg: string) => ({
    trainingOn: "2026-01-01",
    exercises: [{ id: "exercise1", sets: [{ value, weightKg }] }],
  });
  expect(workoutChangesSchema.safeParse(payload("", "")).success).toBe(false);
  expect(workoutChangesSchema.safeParse(payload("1.5", "0")).success).toBe(false);
  expect(workoutChangesSchema.safeParse(payload("8", "-1")).success).toBe(false);
  expect(workoutChangesSchema.safeParse(payload("8", "1.001")).success).toBe(false);
  expect(workoutChangesSchema.parse(payload("8", "")).exercises[0]?.sets[0]).toEqual({
    value: 8,
    weightKg: 0,
  });
  expect(
    workoutChangesSchema.parse(payload("30", "12.50")).exercises[0]?.sets[0],
  ).toEqual({ value: 30, weightKg: 12.5 });
});

it("rejects an empty completed-workout correction while permitting a partial routine", async () => {
  const { completedWorkoutChangesSchema } = await import("./training");
  expect(
    completedWorkoutChangesSchema.safeParse({
      trainingOn: "2026-01-01",
      exercises: [{ id: "first", sets: [] }],
    }).success,
  ).toBe(false);
  expect(
    completedWorkoutChangesSchema.safeParse({
      trainingOn: "2026-01-01",
      exercises: [
        { id: "first", sets: [] },
        { id: "second", sets: [{ value: "30", weightKg: "" }] },
      ],
    }).success,
  ).toBe(true);
});
