"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function GoogleSignInButton() {
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function signInWithGoogle() {
    setError(null);
    setIsPending(true);

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/home",
      });

      if (result.error) {
        setError(result.error.message ?? "Google sign-in could not start. Try again.");
        setIsPending(false);
      }
    } catch {
      setError("Google sign-in could not start. Check your connection and try again.");
      setIsPending(false);
    }
  }

  return (
    <div className="mt-8">
      <button
        className="flex min-h-12 w-full items-center justify-center rounded-xl bg-slate-950 px-5 py-3 text-base font-semibold text-white transition hover:bg-slate-800 disabled:cursor-wait disabled:bg-slate-500"
        disabled={isPending}
        onClick={signInWithGoogle}
        type="button"
      >
        {isPending ? "Opening Google…" : "Continue with Google"}
      </button>
      {error ? (
        <p aria-live="polite" className="mt-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
