import { describe, expect, it } from "vitest";
import { validatePlanSelection } from "@/lib/plans";

describe("validatePlanSelection", () => {
  it("deduplicates Should task IDs and permits three selections", () => {
    expect(validatePlanSelection("must", ["a", "a", "b", "c"])).toEqual([
      "a",
      "b",
      "c",
    ]);
  });

  it("rejects duplicate Must/Should or more than three Should tasks", () => {
    expect(() => validatePlanSelection("a", ["a"])).toThrow("both Must and Should");
    expect(() => validatePlanSelection(null, ["a", "b", "c", "d"])).toThrow(
      "no more than three",
    );
  });
});
