"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Plus, X } from "lucide-react";

type FormDialogProps = {
  action: (formData: FormData) => Promise<void>;
  children: ReactNode;
  description: string;
  submitLabel: string;
  title: string;
  triggerLabel: string;
};

export function FormDialog({
  action,
  children,
  description,
  submitLabel,
  title,
  triggerLabel,
}: FormDialogProps) {
  const [open, setOpen] = useState(false);

  async function submit(formData: FormData) {
    await action(formData);
    setOpen(false);
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button type="button" className="btn-primary">
          <Plus aria-hidden="true" size={20} />
          {triggerLabel}
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/35" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[min(42rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-[var(--border)] bg-white p-5 shadow-2xl sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-xl font-bold text-slate-950">
                {title}
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-slate-600">
                {description}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label={`Close ${title.toLowerCase()}`}
                className="grid size-11 shrink-0 place-items-center rounded-xl text-slate-600 hover:bg-[var(--surface-subtle)]"
              >
                <X aria-hidden="true" size={20} />
              </button>
            </Dialog.Close>
          </div>
          <form action={submit} className="mt-5">
            {children}
            <button className="btn-primary mt-5">{submitLabel}</button>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
