import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import Image from "next/image";

export default function LandingPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl items-center px-5 py-12">
      <section className="surface-card w-full p-7 sm:p-12">
        <div className="flex items-center gap-3">
          <Image
            src="/discipline-logo.png"
            width={52}
            height={52}
            alt=""
            className="size-13 rounded-xl object-contain"
          />
          <span className="font-[var(--font-serif)] text-3xl">Discipline</span>
        </div>
        <p className="eyebrow mt-8">Your day, with intention</p>
        <h1 className="display-title mt-3">A calmer way to act on today.</h1>
        <p className="mt-5 max-w-xl text-lg leading-8 text-[var(--muted)]">
          Sign in to keep your personal practice in sync across the devices you use
          every day.
        </p>
        <GoogleSignInButton />
      </section>
    </main>
  );
}
