"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, Settings } from "lucide-react";
import { SignOutButton } from "@/components/auth/sign-out-button";

type AccountMenuProps = {
  user: { name: string; email: string };
  mobile?: boolean;
};

function initials(name: string) {
  const value = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return value || "U";
}

export function AccountMenu({ user, mobile = false }: AccountMenuProps) {
  const menuRef = useRef<HTMLDetailsElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    function closeOnOutsideInteraction(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", closeOnOutsideInteraction);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideInteraction);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <details
      ref={menuRef}
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
      className="group relative [&_summary::-webkit-details-marker]:hidden"
    >
      <summary
        aria-label={mobile ? "Open account menu" : undefined}
        className={
          mobile
            ? "grid size-11 cursor-pointer list-none place-items-center rounded-xl hover:bg-black/5"
            : "flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-xl px-3 py-2 hover:bg-white/60"
        }
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--accent)] text-sm font-bold text-white">
          {initials(user.name)}
        </span>
        {!mobile && (
          <>
            <span className="min-w-0 flex-1 text-left">
              <span className="block truncate text-sm font-semibold text-slate-950">
                {user.name}
              </span>
              <span className="block truncate text-xs text-[var(--muted)]">
                {user.email}
              </span>
            </span>
            <ChevronDown
              aria-hidden="true"
              className="transition-transform group-open:rotate-180"
              size={18}
            />
          </>
        )}
      </summary>
      <div
        className={`absolute z-50 w-60 rounded-xl border border-[var(--border)] bg-white p-2 shadow-lg ${
          mobile
            ? "right-0 top-[calc(100%+0.5rem)]"
            : "bottom-[calc(100%+0.5rem)] left-0"
        }`}
      >
        {mobile && (
          <div className="border-b border-[var(--border)] px-3 py-2">
            <p className="truncate text-sm font-semibold text-slate-950">{user.name}</p>
            <p className="truncate text-xs text-[var(--muted)]">{user.email}</p>
          </div>
        )}
        <Link
          href="/settings"
          className="mt-1 flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
        >
          <Settings aria-hidden="true" size={19} />
          Settings
        </Link>
        <SignOutButton icon={<LogOut aria-hidden="true" size={19} />} />
      </div>
    </details>
  );
}
