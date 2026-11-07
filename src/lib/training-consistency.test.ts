import { describe, expect, it } from "vitest";
import { trainingWeekStart, summarizeTrainingWeeks } from "./training-consistency";

describe("training weeks", () => {
  it("groups Sunday and Monday on opposite sides of a year boundary", () => {
    expect(trainingWeekStart("2027-01-03")).toBe("2026-12-28");
    expect(trainingWeekStart("2027-01-04")).toBe("2027-01-04");
  });
});

it("counts actual sessions separately, keeps empty weeks and does not invent earlier goals", () => {
  expect(
    summarizeTrainingWeeks(
      "2028-03-13",
      ["2028-02-29", "2028-02-29", "2028-03-05", "2028-03-13"],
      [
        { effectiveWeek: "2028-03-06", target: 2 },
        { effectiveWeek: "2028-03-13", target: 4 },
      ],
    ),
  ).toEqual([
    { week: "2028-02-28", completed: 3, goal: null },
    { week: "2028-03-06", completed: 0, goal: 2 },
    { week: "2028-03-13", completed: 1, goal: 4 },
  ]);
});

it("recomputes corrected actual dates against the applicable historical target", () => {
  const goals = [
    { effectiveWeek: "2026-11-02", target: 2 },
    { effectiveWeek: "2026-11-09", target: 3 },
  ];
  expect(
    summarizeTrainingWeeks("2026-11-10", ["2026-11-02", "2026-11-03"], goals),
  ).toEqual([
    { week: "2026-11-02", completed: 2, goal: 2 },
    { week: "2026-11-09", completed: 0, goal: 3 },
  ]);
  expect(summarizeTrainingWeeks("2026-11-10", ["2026-11-09"], goals)).toEqual([
    { week: "2026-11-02", completed: 0, goal: 2 },
    { week: "2026-11-09", completed: 1, goal: 3 },
  ]);
});

it("shows the empty current week without manufacturing a goal", () => {
  expect(summarizeTrainingWeeks("2026-11-08", [], [])).toEqual([
    { week: "2026-11-02", completed: 0, goal: null },
  ]);
});
