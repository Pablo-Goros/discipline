"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ProtectedError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main className="mx-auto max-w-xl px-4 py-16 sm:px-6">
      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-red-200 sm:p-10">
        <p className="text-sm font-semibold tracking-wide text-red-700 uppercase">
          Change not confirmed
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
          We could not save that update.
        </h1>
        <p className="mt-4 leading-7 text-slate-600">
          Your latest view may be out of date. Check your connection, then retry.
          Refreshing first is safest if another device may have changed the same item.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            onClick={reset}
            className="min-h-11 rounded-xl bg-blue-700 px-5 font-semibold text-white hover:bg-blue-800"
          >
            Retry
          </button>
          <button
            onClick={() => router.refresh()}
            className="min-h-11 rounded-xl border border-slate-300 px-5 font-semibold text-slate-700 hover:bg-slate-100"
          >
            Refresh data
          </button>
        </div>
      </section>
    </main>
  );
}
