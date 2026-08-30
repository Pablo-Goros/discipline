"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function SignOutButton({ icon }: { icon?: React.ReactNode }) {
  const [isPending, setIsPending] = useState(false);

  async function signOut() {
    setIsPending(true);
    await authClient.signOut();
    window.location.assign("/");
  }

  return (
    <button
      className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-sm font-semibold text-slate-700 hover:bg-red-50 hover:text-red-700 disabled:cursor-wait disabled:opacity-60"
      disabled={isPending}
      onClick={signOut}
      type="button"
    >
      {icon}
      {isPending ? "Signing out…" : "Sign out"}
    </button>
  );
}
