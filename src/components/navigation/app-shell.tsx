"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  CheckCircle2,
  ListTodo,
  Scale,
  Settings,
  Sun,
} from "lucide-react";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { SyncControls } from "@/components/sync/sync-controls";

const primary = [
  { href: "/home", label: "Today", icon: Sun },
  { href: "/plan", label: "Plan", icon: CalendarDays },
  { href: "/tasks", label: "Tasks", icon: ListTodo },
  { href: "/habits", label: "Habits", icon: CheckCircle2 },
  { href: "/weight", label: "Weight", icon: Scale },
];

function NavLink({
  href,
  label,
  icon: Icon,
  mobile = false,
}: (typeof primary)[number] & { mobile?: boolean }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={
        mobile
          ? `flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg text-[11px] font-medium ${active ? "text-[var(--accent)]" : "text-[var(--muted)]"}`
          : `flex min-h-12 items-center gap-3 rounded-lg px-4 font-medium ${active ? "bg-[var(--surface-active)] text-[var(--accent-bright)]" : "hover:bg-white/60"}`
      }
    >
      <Icon size={mobile ? 22 : 26} strokeWidth={1.8} aria-hidden="true" />
      <span>{label}</span>
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen lg:pl-[260px]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] flex-col justify-between border-r border-[var(--border)] bg-[var(--surface-subtle)] px-6 py-10 lg:flex">
        <div>
          <Link
            href="/home"
            className="flex items-center gap-3"
            aria-label="Discipline home"
          >
            <Image
              src="/discipline-logo.png"
              width={44}
              height={44}
              alt=""
              className="h-11 w-11 rounded-xl object-contain"
            />
            <span className="font-[var(--font-serif)] text-3xl">Discipline</span>
          </Link>
          <p className="mt-1 pl-14 text-[10px] font-semibold tracking-wider text-[var(--muted)]">
            PLAN. PRACTICE. PROGRESS.
          </p>
          <nav aria-label="Primary" className="mt-10 grid gap-1">
            {primary.map((item) => (
              <NavLink key={item.href} {...item} />
            ))}
          </nav>
        </div>
        <div className="grid gap-2">
          <Link
            href="/settings"
            className="flex min-h-12 items-center gap-3 rounded-lg px-4 font-medium hover:bg-white/60"
          >
            <Settings size={26} strokeWidth={1.8} />
            Settings
          </Link>
          <div className="border-t border-[var(--border)] pt-3">
            <SyncControls />
            <SignOutButton />
          </div>
        </div>
      </aside>
      <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--background),transparent_5%)] px-4 backdrop-blur lg:hidden">
        <Link
          href="/home"
          className="flex items-center gap-2 font-[var(--font-serif)] text-2xl"
        >
          <Image
            src="/discipline-logo.png"
            width={36}
            height={36}
            alt=""
            className="h-9 w-9 rounded-lg object-contain"
          />
          Discipline
        </Link>
        <Link
          href="/settings"
          aria-label="Settings"
          className="grid size-11 place-items-center rounded-xl"
        >
          <Settings size={24} />
        </Link>
      </header>
      <div>{children}</div>
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 flex border-t border-[var(--border)] bg-white px-1 pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {primary.map((item) => (
          <NavLink key={item.href} {...item} mobile />
        ))}
      </nav>
    </div>
  );
}
