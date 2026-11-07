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
