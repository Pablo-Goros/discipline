import { DeleteAccountForm } from "@/components/account/delete-account-form";
import { TimezoneForm } from "@/components/account/timezone-form";
import { redirect } from "next/navigation";
import { requireOnboardedUser } from "@/lib/session";

export default async function SettingsPage() {
  const user = await requireOnboardedUser();
  const timezone = user.timezone;

  if (!timezone) {
    redirect("/onboarding/timezone");
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      <div className="space-y-8">
        <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
          <p className="text-sm font-semibold tracking-wide text-blue-700 uppercase">
            Account
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
            Settings
          </h1>
          <dl className="mt-7 divide-y divide-slate-200 rounded-2xl border border-slate-200">
            <div className="p-4">
              <dt className="text-sm font-medium text-slate-500">Google identity</dt>
              <dd className="mt-1 font-semibold text-slate-950">{user.name}</dd>
              <dd className="text-slate-700">{user.email}</dd>
            </div>
            <div className="p-4">
              <dt className="text-sm font-medium text-slate-500">Current timezone</dt>
              <dd className="mt-1 font-mono font-semibold text-slate-950">
                {timezone}
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
          <h2 className="text-xl font-bold text-slate-950">Change timezone</h2>
          <p className="mt-2 max-w-2xl leading-7 text-slate-600">
            The change applies now and in the future. Existing dated activity retains
            its original calendar date.
          </p>
          <div className="mt-7">
            <TimezoneForm currentTimezone={timezone} mode="change" />
          </div>
        </section>

        <section className="rounded-3xl border border-red-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-red-950">Danger zone</h2>
          <p className="mt-2 leading-7 text-slate-600">
            Delete your account only if you want to immediately remove all live
            Discipline data.
          </p>
          <div className="mt-6">
            <DeleteAccountForm email={user.email} />
          </div>
        </section>
      </div>
    </main>
  );
}
