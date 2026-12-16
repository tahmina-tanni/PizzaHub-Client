import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAMES } from "@/lib/constants";

/** Only allow same-origin, absolute paths as post-auth destinations. */
function safeReturnTo(value: string | null): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

/**
 * Route protection for the auth pages and authenticated pages.
 *
 * This only checks that a session cookie is present. It is a UX guard, not an
 * authorization boundary: every API route still verifies the Better Auth JWT
 * and re-reads the user from MongoDB before acting.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession = SESSION_COOKIE_NAMES.some((name) => request.cookies.has(name));

  if (pathname.startsWith("/dashboard") && !hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("returnTo", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  // Menu browsing stays public at `/menu`; only item detail pages require a
  // signed-in session.
  if (pathname.startsWith("/menu/") && !hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("returnTo", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  // A dashboard guard that could not clear a server-rejected session cookie
  // (see `redirectToLogin` in src/lib/auth-client.ts) adds ?session=expired;
  // let the login page render so the user can sign in again instead of being
  // bounced back to the dashboard.
  const staleSession =
    pathname === "/login" && request.nextUrl.searchParams.get("session") === "expired";

  if ((pathname === "/login" || pathname === "/register") && hasSession && !staleSession) {
    const returnTo = safeReturnTo(request.nextUrl.searchParams.get("returnTo"));
    const target = new URL(returnTo ?? "/dashboard", request.url);
    const url = request.nextUrl.clone();
    url.pathname = target.pathname;
    url.search = target.search;
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/menu/:path*", "/login", "/register"],
};
