import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";

export default function LandingPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl items-center px-6 py-16">
      <section className="w-full rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200 sm:p-12">
        <p className="text-sm font-semibold tracking-wide text-blue-700 uppercase">
          Discipline
        </p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
          A calmer way to act on today.
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
          Sign in to keep your personal practice in sync across the devices you use
          every day.
        </p>
        <GoogleSignInButton />
      </section>
    </main>
  );
}
