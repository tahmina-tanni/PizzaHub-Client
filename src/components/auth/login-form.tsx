"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { loginSchema } from "@/lib/validators";
import { safeReturnTo } from "@/lib/utils";

/** Marker the login page uses to recognise a failed Google sign-in redirect. */
const OAUTH_ERROR = "oauth";

/**
 * Where Better Auth sends the browser when Google sign-in fails. Better Auth
 * appends its own `&error=<code>` after these parameters, so `error=oauth`
 * stays the first `error` value and `returnTo` is preserved for the retry.
 */
function oauthErrorURL(returnTo: string): string {
  const params = new URLSearchParams({ error: OAUTH_ERROR, returnTo });
  return `/login?${params.toString()}`;
}

/**
 * Friendly copy only. The provider's own `error_description` is never shown:
 * anyone can craft a link with arbitrary text in it.
 */
function oauthErrorMessage(codes: string[]): string {
  if (codes.includes("access_denied")) {
    return "Google sign-in was cancelled. You can try again, or sign in with your email and password.";
  }
  return "We couldn't sign you in with Google. Please try again, or sign in with your email and password.";
}

const inputClass =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:opacity-60";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = safeReturnTo(searchParams.get("returnTo")) ?? "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [googlePending, setGooglePending] = useState(false);
  const errorCodes = searchParams.getAll("error");
  const oauthFailed = errorCodes[0] === OAUTH_ERROR;
  const [oauthErrorDismissed, setOauthErrorDismissed] = useState(false);
  const showOauthError = oauthFailed && !oauthErrorDismissed;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setOauthErrorDismissed(true);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Check your details and try again.");
      return;
    }

    setPending(true);
    const { error } = await authClient.signIn.email({
      email: parsed.data.email,
      password: parsed.data.password,
      rememberMe: true,
    });
    setPending(false);

    if (error) {
      toast.error(error.message ?? "Unable to sign in with those credentials.");
      return;
    }

    toast.success("Welcome back to PizzaHub.");
    router.push(returnTo);
    router.refresh();
  }

  async function onGoogle() {
    setGooglePending(true);
    setOauthErrorDismissed(true);
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: returnTo,
      errorCallbackURL: oauthErrorURL(returnTo),
    });
    setGooglePending(false);

    if (error) {
      // Sign-in could not even start (for example Google is not configured):
      // show the same friendly message as a failed Google redirect.
      setOauthErrorDismissed(false);
      router.replace(oauthErrorURL(returnTo));
    }
  }

  return (
    <div className="space-y-5">
      {showOauthError ? (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
        >
          {oauthErrorMessage(errorCodes.slice(1))}
        </p>
      ) : null}

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className={inputClass}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={pending || googlePending}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="password" className="text-sm font-medium">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Your password"
            className={inputClass}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={pending || googlePending}
            required
          />
        </div>

        <Button type="submit" className="h-10 w-full" disabled={pending || googlePending}>
          {pending ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <div className="flex items-center gap-3 text-xs uppercase tracking-wide text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>

      <Button
        type="button"
        variant="outline"
        className="h-10 w-full"
        onClick={onGoogle}
        disabled={pending || googlePending}
      >
        {googlePending ? "Redirecting…" : "Continue with Google"}
      </Button>
    </div>
  );
}
