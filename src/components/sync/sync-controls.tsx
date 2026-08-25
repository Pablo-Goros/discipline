"use client";

import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";

export function SyncControls() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function refresh() {
    startTransition(() => {
      router.refresh();
    });
  }

  useEffect(() => {
    const refreshOnReturn = () => {
      if (document.visibilityState === "visible") refresh();
    };
    window.addEventListener("focus", refreshOnReturn);
    document.addEventListener("visibilitychange", refreshOnReturn);
    return () => {
      window.removeEventListener("focus", refreshOnReturn);
      document.removeEventListener("visibilitychange", refreshOnReturn);
    };
  });

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={refresh}
        disabled={pending}
        className="min-h-11 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Refreshing…" : "Refresh"}
      </button>
      <span aria-live="polite" className="sr-only">
        {pending ? "Refreshing your latest data." : "Latest data loaded."}
      </span>
    </div>
  );
}
