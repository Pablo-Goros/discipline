"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { isRedirectError } from "next/dist/client/components/redirect-error";

type FormDialogProps = {
  action: (formData: FormData) => Promise<void>;
  children: ReactNode;
  description: string;
  destructiveAction?: (formData: FormData) => Promise<void>;
  destructiveLabel?: string;
  submitLabel: string;
  title: string;
  trigger?: ReactNode;
  triggerClassName?: string;
  triggerLabel: string;
};

export function FormDialog({
  action,
  children,
  description,
  destructiveAction,
  destructiveLabel,
  submitLabel,
  title,
  trigger,
  triggerClassName,
  triggerLabel,
}: FormDialogProps) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function submit(formData: FormData) {
    setError(null);
    try {
      await action(formData);
      setOpen(false);
      router.refresh();
    } catch (cause) {
      if (isRedirectError(cause)) throw cause;
      setError(
        cause instanceof Error ? cause.message : "Unable to save. Please retry.",
      );
    }
  }

  async function submitDestructive(formData: FormData) {
    if (!destructiveAction) return;
    setError(null);
    try {
      await destructiveAction(formData);
      setOpen(false);
      router.refresh();
    } catch (cause) {
      if (isRedirectError(cause)) throw cause;
      setError(
        cause instanceof Error ? cause.message : "Unable to save. Please retry.",
      );
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          aria-label={trigger ? triggerLabel : undefined}
          className={triggerClassName ?? "btn-primary"}
        >
          {trigger ?? (
            <>
              <Plus aria-hidden="true" size={20} />
              {triggerLabel}
            </>
          )}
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
            {error && (
              <p role="alert" className="mt-3 text-sm text-red-700">
                {error}
              </p>
            )}
            <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:items-center sm:justify-between">
              {destructiveAction && destructiveLabel && (
                <button
                  type="submit"
                  formAction={submitDestructive}
                  formNoValidate
                  className="min-h-11 rounded-xl px-4 font-semibold text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
                >
                  {destructiveLabel}
                </button>
              )}
              <button type="submit" className="btn-primary min-h-11 sm:ml-auto">
                {submitLabel}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
