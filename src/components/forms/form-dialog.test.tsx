import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FormDialog } from "@/components/forms/form-dialog";

describe("FormDialog", () => {
  it("keeps form fields hidden until the trigger opens the dialog", () => {
    render(
      <FormDialog
        action={vi.fn()}
        title="New task"
        description="Create a task."
        submitLabel="Add task"
        triggerLabel="New task"
      >
        <label>
          Task
          <input name="title" />
        </label>
      </FormDialog>,
    );

    expect(screen.queryByLabelText("Task")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "New task" }));

    expect(screen.getByRole("dialog", { name: "New task" })).toBeInTheDocument();
    expect(screen.getByLabelText("Task")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Close new task" }));

    expect(screen.queryByLabelText("Task")).not.toBeInTheDocument();
  });
});
