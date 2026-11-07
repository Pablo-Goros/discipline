import { describe, expect, it } from "vitest";
import { precedingExerciseResults } from "./training-history";

describe("previous completed exercise results", () => {
  it("uses actual training dates and stable session identity for retrospective sessions", () => {
    const results = [
      { workoutId: "a", trainingOn: "2026-11-01" },
      { workoutId: "b", trainingOn: "2026-11-03" },
      { workoutId: "d", trainingOn: "2026-11-03" },
      { workoutId: "e", trainingOn: "2026-11-04" },
    ];
    expect(precedingExerciseResults(results, "2026-11-03", "c")).toEqual(results[1]);
    expect(precedingExerciseResults(results, "2026-10-31", "z")).toBeNull();
    expect(precedingExerciseResults(results, "2026-11-03", "b")).toEqual(results[0]);
  });
});
