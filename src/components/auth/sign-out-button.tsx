"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const [isPending, setIsPending] = useState(false);

  async function signOut() {
    setIsPending(true);
    await authClient.signOut();
    window.location.assign("/");
  }

  return (
    <button
      className="min-h-11 rounded-lg px-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-wait"
      disabled={isPending}
      onClick={signOut}
      type="button"
    >
      {isPending ? "Signing out…" : "Sign out"}
    </button>
  );
}
