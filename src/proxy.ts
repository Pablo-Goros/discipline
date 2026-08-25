import { getSessionCookie } from "better-auth/cookies";
import { NextRequest, NextResponse } from "next/server";

const protectedPathPrefixes = ["/home", "/settings", "/onboarding"];

/**
 * A fast redirect only. Every page/action still performs an authoritative
 * database-backed session check through `requireCurrentUser`.
 */
export function proxy(request: NextRequest) {
  const isProtectedPath = protectedPathPrefixes.some((prefix) =>
    request.nextUrl.pathname.startsWith(prefix),
  );

  if (isProtectedPath && !getSessionCookie(request)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/home/:path*", "/settings/:path*", "/onboarding/:path*"],
};
