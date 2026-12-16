"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

/**
 * Better Auth browser client.
 *
 * No baseURL is configured on purpose: Better Auth defaults to the
 * same-origin `/api/auth` path, which the Next.js rewrite forwards to the
 * Express server. That keeps the session cookie host-only on the app origin
 * (the primary deployment) and avoids any cross-origin cookie handling.
 */
export const authClient = createAuthClient({
  plugins: [
    inferAdditionalFields({
      user: {
        role: {
          type: "string",
          required: false,
          defaultValue: "customer",
          input: true,
        },
        isBlocked: {
          type: "boolean",
          required: false,
          defaultValue: false,
          input: false,
        },
        businessName: {
          type: "string",
          required: false,
          input: true,
        },
        location: {
          type: "string",
          required: false,
          input: true,
        },
        subscriptionPlan: {
          type: "string",
          required: false,
          defaultValue: "free",
          input: false,
        },
        subscriptionExpiresAt: {
          type: "date",
          required: false,
          input: false,
        },
      },
    }),
    jwtClient(),
  ],
});

export type AuthSession = typeof authClient.$Infer.Session;
export type AuthUser = AuthSession["user"];

let signingOut = false;

export function beginSignOut(): void {
  signingOut = true;
}

export function clearSignOut(): void {
  signingOut = false;
}

export function isSigningOut(): boolean {
  return signingOut;
}

let staleCookieClear: Promise<boolean> | null = null;

/**
 * Query flag telling the proxy that the server rejected this session cookie
 * and it could not be cleared, so `/login` must render instead of bouncing
 * back to `/dashboard`. Keep in sync with `src/proxy.ts`.
 */
const STALE_SESSION_QUERY = "session=expired";

/**
 * Sends a visitor with no valid session to the login page.
 *
 * Call this only after `useSession()` has resolved to no session. On a
 * dashboard route that means the proxy saw a session cookie that the server
 * rejected (for example a cookie signed with a rotated BETTER_AUTH_SECRET).
 * Better Auth treats such a cookie as "no session" but leaves it in place, and
 * the proxy only checks that the cookie exists, so `/login` would bounce back
 * to `/dashboard` forever. Sign-out always expires the cookie server-side, so
 * clear it first, then redirect. Valid sessions never reach this function.
 */
export function redirectToLogin(
  router: { replace: (href: string) => void },
  pathname: string | null,
): void {
  const target = `/login?returnTo=${encodeURIComponent(pathname || "/dashboard")}`;
  if (!staleCookieClear) {
    // One request even when several guards on the page redirect at once, and
    // never block the redirect for long if the sign-out request stalls.
    // Resolves true only when the server confirmed the sign-out (the client
    // returns HTTP errors as `{ error }` rather than throwing).
    staleCookieClear = Promise.race([
      authClient.signOut().then(
        (result) => !result?.error,
        () => false,
      ),
      new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 4000)),
    ]).finally(() => {
      // Keep the settled promise briefly so the session refresh that follows
      // sign-out (and other guards on the page) reuse it instead of signing
      // out again; a later stale cookie in the same tab is still handled.
      setTimeout(() => {
        staleCookieClear = null;
      }, 5000);
    });
  }
  // If the cookie could not be cleared (sign-out failed or timed out), flag the
  // redirect so the proxy renders /login instead of sending it back here.
  void staleCookieClear.then((cleared) =>
    router.replace(cleared ? target : `${target}&${STALE_SESSION_QUERY}`),
  );
}
