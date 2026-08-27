"use client";

import { useActionState, useState } from "react";
import { permanentlyDeleteAccount } from "@/app/actions/account";
import { initialAccountActionState } from "@/lib/account-action-state";

type DeleteAccountFormProps = {
  email: string;
};

export function DeleteAccountForm({ email }: DeleteAccountFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [state, formAction, isPending] = useActionState(
    permanentlyDeleteAccount,
    initialAccountActionState,
  );

  if (!isOpen) {
    return (
      <button
        className="min-h-11 rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
        onClick={() => setIsOpen(true)}
        type="button"
      >
        Delete account
      </button>
    );
  }

  return (
    <form
      action={formAction}
      className="mt-5 space-y-4 rounded-xl border border-red-300 bg-red-50 p-5"
    >
      <div>
        <h3 className="font-semibold text-red-950">Delete account permanently</h3>
        <p className="mt-2 text-sm leading-6 text-red-900">
          This immediately removes your account and all of its live data. It cannot be
          recovered.
        </p>
      </div>
      <label className="block text-sm font-medium text-red-950" htmlFor="delete-email">
        Type {email} to continue
        <input
          autoComplete="email"
          className="mt-2 min-h-11 w-full rounded-lg border border-red-300 bg-white px-3 text-slate-950"
          id="delete-email"
          name="email"
          required
          type="email"
        />
      </label>
      <label
        className="block text-sm font-medium text-red-950"
        htmlFor="delete-confirmation"
      >
        Type DELETE MY ACCOUNT to confirm
        <input
          autoComplete="off"
          className="mt-2 min-h-11 w-full rounded-lg border border-red-300 bg-white px-3 text-slate-950"
          id="delete-confirmation"
          name="confirmation"
          required
        />
      </label>
      {state.error ? (
        <p aria-live="polite" className="text-sm text-red-800" role="alert">
          {state.error}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <button
          className="min-h-11 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:cursor-wait disabled:bg-red-400"
          disabled={isPending}
          type="submit"
        >
          {isPending ? "Deleting…" : "Delete permanently"}
        </button>
        <button
          className="min-h-11 rounded-lg px-4 py-2 text-sm font-semibold text-red-800 hover:bg-red-100"
          disabled={isPending}
          onClick={() => setIsOpen(false)}
          type="button"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
