import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FormDialog } from "@/components/forms/form-dialog";

const refresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh }),
}));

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

  it("keeps destructive and primary actions in a separated footer", () => {
    render(
      <FormDialog
        action={vi.fn()}
        destructiveAction={vi.fn()}
        destructiveLabel="Delete task"
        title="Edit task"
        description="Update this task's details."
        submitLabel="Save changes"
        triggerLabel="Edit task"
      >
        <input name="id" type="hidden" value="task-1" />
      </FormDialog>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Edit task" }));

    const deleteButton = screen.getByRole("button", { name: "Delete task" });
    const saveButton = screen.getByRole("button", { name: "Save changes" });

    expect(deleteButton.parentElement).toBe(saveButton.parentElement);
    expect(deleteButton.parentElement).toHaveClass("border-t");
    expect(deleteButton).toHaveAttribute("formnovalidate");
  });

  it("submits each footer action to the matching handler", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const remove = vi.fn().mockResolvedValue(undefined);
    render(
      <FormDialog
        action={save}
        destructiveAction={remove}
        destructiveLabel="Delete task"
        title="Edit task"
        description="Update this task's details."
        submitLabel="Save changes"
        triggerLabel="Edit task"
      >
        <input name="id" type="hidden" value="task-1" />
      </FormDialog>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Edit task" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete task" }));
    await waitFor(() => expect(remove).toHaveBeenCalledOnce());
    expect(save).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Edit task" }));
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(save).toHaveBeenCalledOnce());
    expect(remove).toHaveBeenCalledOnce();
  });
});
