"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { changeTimezone, confirmInitialTimezone } from "@/app/actions/account";
import { initialAccountActionState } from "@/lib/account-action-state";
import { isIanaTimeZone, timezoneChangePreview } from "@/lib/timezone";

type TimezoneFormProps = {
  currentTimezone?: string;
  mode: "initial" | "change";
};

function detectBrowserTimezone(): string {
  const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return isIanaTimeZone(detected) ? detected : "UTC";
}

export function TimezoneForm({ currentTimezone, mode }: TimezoneFormProps) {
  const action = mode === "initial" ? confirmInitialTimezone : changeTimezone;
  const [state, formAction, isPending] = useActionState(
    action,
    initialAccountActionState,
  );
  const [timezone, setTimezone] = useState(currentTimezone ?? "UTC");
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (mode === "initial") {
      const timer = window.setTimeout(() => setTimezone(detectBrowserTimezone()), 0);
      return () => window.clearTimeout(timer);
    }
  }, [mode]);

  const preview = useMemo(() => {
    if (mode !== "change" || !currentTimezone || !isIanaTimeZone(timezone)) {
      return null;
    }

    return timezoneChangePreview(currentTimezone, timezone);
  }, [currentTimezone, mode, timezone]);

  return (
    <form action={formAction} className="space-y-6">
      <div>
        <label
          className="block text-sm font-semibold text-slate-800"
          htmlFor="timezone"
        >
          Your timezone
        </label>
        <input
          aria-describedby="timezone-help"
          className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-slate-950 shadow-sm"
          id="timezone"
          name="timezone"
          onChange={(event) => {
            setTimezone(event.target.value);
            setConfirmed(false);
          }}
          required
          value={timezone}
        />
        <p className="mt-2 text-sm text-slate-600" id="timezone-help">
          Use an IANA name such as America/Argentina/Buenos_Aires. We detected this
          value from your browser when possible.
        </p>
      </div>

      {preview ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <p className="font-semibold">Review the calendar-date effect</p>
          <dl className="mt-3 grid gap-2 sm:grid-cols-2">
            <div>
              <dt className="text-amber-800">Current timezone date</dt>
              <dd className="font-mono font-semibold">{preview.previousDate}</dd>
            </div>
            <div>
              <dt className="text-amber-800">New timezone date</dt>
              <dd className="font-mono font-semibold">{preview.nextDate}</dd>
            </div>
          </dl>
          <p className="mt-3">
            Existing completed and planned dates keep their original calendar dates.
          </p>
          <input name="previousDate" type="hidden" value={preview.previousDate} />
          <input name="nextDate" type="hidden" value={preview.nextDate} />
        </div>
      ) : null}

      <label className="flex items-start gap-3 text-sm leading-6 text-slate-700">
        <input
          checked={confirmed}
          className="mt-1 size-4 rounded border-slate-300"
          name="confirmed"
          onChange={(event) => setConfirmed(event.target.checked)}
          type="checkbox"
        />
        <span>
          {mode === "initial"
            ? "I confirm this is the timezone Discipline should use for my calendar days."
            : "I confirm the timezone and both local dates shown above."}
        </span>
      </label>

      {state.error ? (
        <p aria-live="polite" className="text-sm text-red-700" role="alert">
          {state.error}
        </p>
      ) : null}

      <button
        className="min-h-12 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-400"
        disabled={isPending || !confirmed}
        type="submit"
      >
        {isPending
          ? "Saving…"
          : mode === "initial"
            ? "Confirm timezone"
            : "Confirm timezone change"}
      </button>
    </form>
  );
}
