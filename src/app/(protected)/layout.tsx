import Link from "next/link";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { SyncControls } from "@/components/sync/sync-controls";
import { requireCurrentUser } from "@/lib/session";

export default async function ProtectedLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await requireCurrentUser();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex min-h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            className="text-lg font-bold tracking-tight text-slate-950"
            href="/home"
          >
            Discipline
          </Link>
          <nav aria-label="Account navigation" className="flex items-center gap-1">
            <Link
              className="min-h-11 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              href="/tasks"
            >
              Tasks
            </Link>
            <Link
              className="min-h-11 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              href="/plan"
            >
              Plan
            </Link>
            <Link
              className="min-h-11 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              href="/settings"
            >
              Settings
            </Link>
            <SyncControls />
            <SignOutButton />
          </nav>
        </div>
      </header>
      {children}
    </div>
  );
}
