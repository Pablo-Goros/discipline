import { describe, expect, it } from "vitest";
import {
  recurringDates,
  recurringDatesOutsideExceptions,
  scheduleDate,
} from "./training-schedule";

describe("recurring weekday plans", () => {
  it("begins on configuration date and crosses the year without inventing past plans", () => {
    expect(recurringDates("2026-12-30", "2027-01-05", [1, 4])).toEqual([
      "2026-12-31",
      "2027-01-04",
    ]);
  });
  it("includes leap days once even when weekday selections repeat", () => {
    expect(recurringDates("2028-02-28", "2028-03-01", [2, 2])).toEqual(["2028-02-29"]);
  });
  it("does not invent occurrences for a closed rule ending before its start", () => {
    expect(recurringDates("2026-11-07", "2026-11-06", [6])).toEqual([]);
  });
  it("rejects impossible calendar dates and invalid weekdays", () => {
    expect(() => scheduleDate("2027-02-29")).toThrow("real calendar date");
    expect(() => recurringDates("2026-11-07", "2026-11-08", [7])).toThrow(
      "valid weekdays",
    );
  });
});

it("recurrence preserves moved and skipped dates across the year boundary", () => {
  expect(
    recurringDatesOutsideExceptions(
      ["2026-12-28", "2026-12-31", "2027-01-04", "2027-01-07"],
      [
        { originalDate: "2026-12-28", scheduledDate: "2027-01-04" },
        { originalDate: "2026-12-31", scheduledDate: "2026-12-31" },
      ],
    ),
  ).toEqual(["2027-01-07"]);
});

it("linked workout state determines fulfillment independently of actual training date", async () => {
  const { scheduledWorkoutStatus } = await import("./training-schedule");
  expect(
    scheduledWorkoutStatus("2026-01-04", "2026-01-05", { workoutStatus: "COMPLETED" }),
  ).toBe("Completed");
  expect(
    scheduledWorkoutStatus("2026-01-04", "2026-01-05", { workoutStatus: "DRAFT" }),
  ).toBe("In progress");
  expect(scheduledWorkoutStatus("2026-01-04", "2026-01-05", {})).toBe("Missed");
  expect(scheduledWorkoutStatus("2026-01-05", "2026-01-05", { skipped: true })).toBe(
    "Skipped",
  );
});
