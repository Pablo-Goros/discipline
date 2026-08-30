import { describe, expect, it } from "vitest";
import {
  entryChanges,
  inclusiveAverage,
  rollingAverages,
  weeklyAverages,
} from "@/lib/weight";

const entries = [
  { recordedOn: "2026-08-20", weightKg: 80 },
  { recordedOn: "2026-08-26", weightKg: 79 },
  { recordedOn: "2026-08-29", weightKg: 78.5 },
];

describe("weight calculations", () => {
  it("uses inclusive calendar windows", () =>
    expect(inclusiveAverage(entries, "2026-08-29", 7)).toBe(78.75));
  it("calculates changes from the preceding dated entry", () =>
    expect(entryChanges(entries)[2]?.change).toBe(-0.5));
  it("calculates rolling averages", () =>
    expect(rollingAverages(entries)[2]?.rollingAverage).toBe(78.75));
  it("leaves empty weeks empty", () =>
    expect(
      weeklyAverages(entries, "2026-08-29").some((week) => week.average === null),
    ).toBe(true));
});
