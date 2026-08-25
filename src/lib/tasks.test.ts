import { describe, expect, it } from "vitest";
import { isTaskOverdue } from "@/lib/tasks";

describe("isTaskOverdue", () => {
  const active = { completedAt: null, deletedAt: null };

  it("marks incomplete tasks scheduled before today as overdue", () => {
    expect(isTaskOverdue({ ...active, scheduledFor: "2026-08-24" }, "2026-08-25")).toBe(
      true,
    );
  });

  it("does not mark today, completed, deleted, or unscheduled tasks overdue", () => {
    expect(isTaskOverdue({ ...active, scheduledFor: "2026-08-25" }, "2026-08-25")).toBe(
      false,
    );
    expect(
      isTaskOverdue(
        { scheduledFor: "2026-08-24", completedAt: new Date(), deletedAt: null },
        "2026-08-25",
      ),
    ).toBe(false);
    expect(
      isTaskOverdue(
        { scheduledFor: "2026-08-24", completedAt: null, deletedAt: new Date() },
        "2026-08-25",
      ),
    ).toBe(false);
    expect(isTaskOverdue({ ...active, scheduledFor: null }, "2026-08-25")).toBe(false);
  });
});
