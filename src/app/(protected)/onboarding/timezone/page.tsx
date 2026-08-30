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
      <section className="surface-card w-full p-6 sm:p-10">
        <p className="eyebrow">One quick setup step</p>
        <h1 className="display-title mt-3">Confirm your timezone</h1>
        <p className="mt-4 leading-7 text-[var(--muted)]">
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
