import { describe, expect, it } from "vitest";
import { isHabitEligibleOn } from "@/lib/habits";

describe("isHabitEligibleOn", () => {
  it("does not make a habit eligible before its owner-local creation day", () => {
    expect(
      isHabitEligibleOn(
        {
          scheduleKind: "DAILY",
          weekdays: [],
          dayOfMonth: null,
          createdOn: "2026-08-25",
        },
        "2026-08-24",
      ),
    ).toBe(false);
  });

  it("matches ISO weekdays for weekly habits", () => {
    const habit = {
      scheduleKind: "WEEKLY" as const,
      weekdays: [1, 3, 5],
      dayOfMonth: null,
      createdOn: "2026-01-01",
    };
    expect(isHabitEligibleOn(habit, "2026-08-24")).toBe(true);
    expect(isHabitEligibleOn(habit, "2026-08-25")).toBe(false);
  });

  it("skips monthly schedules in months that lack the selected day", () => {
    const habit = {
      scheduleKind: "MONTHLY" as const,
      weekdays: [],
      dayOfMonth: 31,
      createdOn: "2026-01-01",
    };
    expect(isHabitEligibleOn(habit, "2026-03-31")).toBe(true);
    expect(isHabitEligibleOn(habit, "2026-04-30")).toBe(false);
  });
});
