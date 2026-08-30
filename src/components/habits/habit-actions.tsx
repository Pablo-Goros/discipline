"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Ellipsis, Trash2, X } from "lucide-react";
import { deleteHabit, updateHabit } from "@/app/actions/habits";
import { HabitFields } from "@/components/habits/habit-fields";

type HabitActionsProps = {
  habit: {
    id: string;
    name: string;
    icon: string | null;
    scheduleKind: "DAILY" | "WEEKLY" | "MONTHLY";
    weekdays: number[];
    dayOfMonth: number | null;
  };
};

export function HabitActions({ habit }: HabitActionsProps) {
  const [open, setOpen] = useState(false);

  async function saveHabit(formData: FormData) {
    await updateHabit(formData);
    setOpen(false);
  }

  async function removeHabit(formData: FormData) {
    if (
      !window.confirm(`Delete “${habit.name}”? Its completion history will be lost.`)
    ) {
      return;
    }
    await deleteHabit(formData);
    setOpen(false);
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          aria-label={`Edit ${habit.name}`}
          className="grid size-11 shrink-0 place-items-center rounded-xl text-slate-600 hover:bg-[var(--surface-subtle)] hover:text-slate-950"
        >
          <Ellipsis aria-hidden="true" />
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/35" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100vh-2rem)] w-[min(42rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-[var(--border)] bg-white p-5 shadow-2xl sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-xl font-bold text-slate-950">
                Edit habit
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-slate-600">
                Update {habit.name} or remove it from your habits.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close habit editor"
                className="grid size-11 shrink-0 place-items-center rounded-xl text-slate-600 hover:bg-[var(--surface-subtle)]"
              >
                <X aria-hidden="true" size={20} />
              </button>
            </Dialog.Close>
          </div>
          <form action={saveHabit} className="mt-5">
            <input type="hidden" name="id" value={habit.id} />
            <HabitFields habit={habit} />
            <button className="btn-primary mt-5">Save changes</button>
          </form>
          <form
            action={removeHabit}
            className="mt-3 border-t border-[var(--border)] pt-3"
          >
            <input type="hidden" name="id" value={habit.id} />
            <button className="inline-flex min-h-11 items-center gap-2 rounded-xl px-2 font-semibold text-red-700 hover:bg-red-50">
              <Trash2 aria-hidden="true" size={18} />
              Delete habit
            </button>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
