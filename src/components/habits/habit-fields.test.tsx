import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HabitFields } from "@/components/habits/habit-fields";

describe("HabitFields", () => {
  it("shows only the controls required by the selected schedule", () => {
    render(<HabitFields />);

    const schedule = screen.getByLabelText("Schedule");
    expect(screen.queryByRole("group", { name: "Weekdays" })).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Day of the month")).not.toBeInTheDocument();

    fireEvent.change(schedule, { target: { value: "WEEKLY" } });
    expect(screen.getByRole("group", { name: "Weekdays" })).toBeInTheDocument();
    expect(screen.queryByLabelText("Day of the month")).not.toBeInTheDocument();

    fireEvent.change(schedule, { target: { value: "MONTHLY" } });
    expect(screen.queryByRole("group", { name: "Weekdays" })).not.toBeInTheDocument();
    expect(screen.getByLabelText("Day of the month")).toBeInTheDocument();

    fireEvent.change(schedule, { target: { value: "DAILY" } });
    expect(screen.queryByRole("group", { name: "Weekdays" })).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Day of the month")).not.toBeInTheDocument();
  });

  it("offers a large built-in icon library and stores the selected icon name", () => {
    const { container } = render(<HabitFields />);

    expect(
      container.querySelectorAll("[data-habit-icon-option]").length,
    ).toBeGreaterThan(70);
    fireEvent.click(
      within(container).getByRole("button", { name: "Use Dumbbell icon" }),
    );

    expect(container.querySelector('input[name="icon"]')).toHaveValue("dumbbell");
  });

  it("keeps the icon tray in the dialog flow so it is not clipped", () => {
    const { container } = render(<HabitFields />);

    const panel = container.querySelector("[data-habit-icon-panel]");

    expect(panel).not.toBeNull();
    expect(panel).toHaveClass("mt-2", "w-full");
    expect(panel).not.toHaveClass("absolute");
    expect(panel?.closest("details")?.parentElement).toHaveClass("sm:col-span-2");
  });
});
