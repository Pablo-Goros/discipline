import { redirect } from "next/navigation";
import { TimezoneForm } from "@/components/account/timezone-form";
import { requireCurrentUser } from "@/lib/session";

export default async function TimezoneOnboardingPage() {
  const user = await requireCurrentUser();

  if (user.timezone && user.timezoneConfirmedAt) {
    redirect("/home");
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-xl items-center px-4 py-10 sm:px-6">
      <section className="w-full rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-10">
        <p className="text-sm font-semibold tracking-wide text-blue-700 uppercase">
          One quick setup step
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
          Confirm your timezone
        </h1>
        <p className="mt-4 leading-7 text-slate-600">
          Your habits and plans use one account timezone, so today means the same thing
          on your phone and PC.
        </p>
        <div className="mt-8">
          <TimezoneForm mode="initial" />
        </div>
      </section>
    </main>
  );
}
