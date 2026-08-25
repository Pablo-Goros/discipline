import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export async function getCurrentSession() {
  return auth.api.getSession({ headers: await headers() });
}

/**
 * The single authorization boundary for application server code. Future
 * user-owned data access must derive its user ID from this function, never a
 * request body, URL parameter, or client-side store.
 */
export async function requireCurrentUser() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/");
  }

  return session.user;
}

export async function requireOnboardedUser() {
  const user = await requireCurrentUser();

  if (!user.timezone || !user.timezoneConfirmedAt) {
    redirect("/onboarding/timezone");
  }

  return user;
}
