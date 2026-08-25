import { describe, expect, it } from "vitest";
import {
  isIanaTimeZone,
  localCalendarDate,
  timezoneChangePreview,
} from "@/lib/timezone";

describe("timezone helpers", () => {
  const instant = new Date("2026-08-25T02:30:00.000Z");

  it("accepts IANA identifiers and rejects invalid zones", () => {
    expect(isIanaTimeZone("America/Argentina/Buenos_Aires")).toBe(true);
    expect(isIanaTimeZone("not-a-timezone")).toBe(false);
  });

  it("preserves calendar-day differences across zones", () => {
    expect(localCalendarDate("America/Argentina/Buenos_Aires", instant)).toBe(
      "2026-08-24",
    );
    expect(localCalendarDate("Asia/Tokyo", instant)).toBe("2026-08-25");
  });

  it("makes both dates available before a timezone change", () => {
    expect(
      timezoneChangePreview("America/Argentina/Buenos_Aires", "Asia/Tokyo", instant),
    ).toEqual({ previousDate: "2026-08-24", nextDate: "2026-08-25" });
  });
});
