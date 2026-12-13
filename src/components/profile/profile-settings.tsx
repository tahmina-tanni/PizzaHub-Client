"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Loader2,
  RefreshCw,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { VendorProfileSettings } from "@/components/vendor/vendor-profile-settings";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch, ApiError } from "@/lib/api";
import { authClient, isSigningOut } from "@/lib/auth-client";
import type { CustomerProfile } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

const inputClass =
  "w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:opacity-60";

const LOGIN_RETURN_TO = "/login?returnTo=%2Fdashboard%2Fprofile";

function ProfileSkeleton() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <div className="h-6 w-1/4 animate-pulse rounded bg-muted" />
      <div className="mt-6 h-72 animate-pulse rounded-2xl bg-muted" />
      <div className="mt-6 h-32 animate-pulse rounded-2xl bg-muted" />
    </div>
  );
}

function ProfileForm({
  profile,
  onSaved,
}: {
  profile: CustomerProfile;
  onSaved: (profile: CustomerProfile) => void;
}) {
  const router = useRouter();
  const { refetch } = authClient.useSession();
  const [name, setName] = useState(profile.name);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const trimmedName = name.trim();

    if (trimmedName.length < 2) {
      setFormError("Enter a name of at least 2 characters.");
      return;
    }

    if (trimmedName === profile.name) {
      toast.success("Your profile is already up to date.");
      return;
    }

    setSaving(true);
    try {
      const response = await apiFetch<{ profile: CustomerProfile }>("/profile", {
        method: "PATCH",
        body: JSON.stringify({ name: trimmedName }),
      });
      onSaved(response.profile);
      setName(response.profile.name);
      toast.success("Profile updated.");
      await refetch({ query: { disableCookieCache: true } });
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) {
        router.replace(LOGIN_RETURN_TO);
        return;
      }
      const message =
        caught instanceof ApiError
          ? caught.message
          : "Your profile could not be updated.";
      setFormError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <label htmlFor="profile-name" className="text-sm font-medium">
          Full name
        </label>
        <input
          id="profile-name"
          type="text"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={`${inputClass} h-10`}
          maxLength={80}
          disabled={saving}
          required
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="profile-email" className="text-sm font-medium">
          Email address
        </label>
        <input
          id="profile-email"
          type="email"
          autoComplete="email"
          value={profile.email}
          className={`${inputClass} h-10 bg-muted/50`}
          readOnly
        />
        <p className="text-xs text-muted-foreground">
          Email changes aren&apos;t available yet. Contact support if you need to update
          your sign-in address.
        </p>
      </div>

      {formError ? (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
        >
          {formError}
        </p>
      ) : null}

      <Button type="submit" className="h-10 gap-2 px-4" disabled={saving}>
        {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
        {saving ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}

export function ProfileSettings() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [profileState, setProfileState] = useState<{
    key: number;
    profile: CustomerProfile;
  } | null>(null);
  const [error, setError] = useState<{
    key: number;
    status: number;
    message: string;
  } | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const requestKey = reloadToken;

  useEffect(() => {
    if (!isPending && !session && !isSigningOut()) {
      router.replace(LOGIN_RETURN_TO);
      return;
    }
    if (
      !isPending &&
      session &&
      session.user.role !== "customer" &&
      session.user.role !== "vendor"
    ) {
      router.replace("/dashboard");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (!session || session.user.role !== "customer") return;
    const controller = new AbortController();

    apiFetch<{ profile: CustomerProfile }>("/profile", { signal: controller.signal })
      .then((response) => {
        setProfileState({ key: requestKey, profile: response.profile });
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") return;
        if (caught instanceof ApiError && caught.status === 401) {
          router.replace(LOGIN_RETURN_TO);
          return;
        }
        setError({
          key: requestKey,
          status: caught instanceof ApiError ? caught.status : 500,
          message:
            caught instanceof ApiError
              ? caught.message
              : "Your profile could not be loaded.",
        });
      });

    return () => controller.abort();
  }, [session, requestKey, router]);

  if (isPending || !session) {
    return <ProfileSkeleton />;
  }

  if (session.user.role === "vendor") {
    return <VendorProfileSettings />;
  }

  if (session.user.role !== "customer") {
    return <ProfileSkeleton />;
  }

  const loading = profileState?.key !== requestKey && error?.key !== requestKey;
  const activeError = error?.key === requestKey ? error : null;
  const profile = profileState?.key === requestKey ? profileState.profile : null;

  if (loading) return <ProfileSkeleton />;

  if (activeError || !profile) {
    const notFound = activeError?.status === 404;
    return (
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-muted text-2xl">
          🍕
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">
          {notFound ? "Profile not found" : "We couldn't load your profile"}
        </h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {notFound
            ? "This account no longer exists. Please sign in again or contact support."
            : (activeError?.message ?? "Please try again in a moment.")}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/dashboard"
            className={cn(buttonVariants({ size: "lg" }), "h-10 px-4")}
          >
            Back to dashboard
          </Link>
          {!notFound ? (
            <Button
              type="button"
              variant="outline"
              className="h-10 gap-2"
              onClick={() => setReloadToken((value) => value + 1)}
            >
              <RefreshCw className="size-4" />
              Try again
            </Button>
          ) : null}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to dashboard
      </Link>

      <div className="mt-5">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
          Customer account
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Profile settings</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Update the name associated with your PizzaHub account. Your email address is
          read-only for now.
        </p>
      </div>

      <div className="mt-8 grid gap-6">
        <section className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6">
          <div className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <UserRound className="size-4" />
            </span>
            <h2 className="text-lg font-semibold tracking-tight">Personal information</h2>
          </div>
          <div className="mt-5">
            <ProfileForm
              profile={profile}
              onSaved={(updated) =>
                setProfileState({ key: requestKey, profile: updated })
              }
            />
          </div>
        </section>

        <section className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6">
          <div className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <ShieldCheck className="size-4" />
            </span>
            <h2 className="text-lg font-semibold tracking-tight">Account details</h2>
          </div>
          <dl className="mt-5 grid gap-4 sm:grid-cols-3">
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">Role</dt>
              <dd className="mt-1 text-sm font-medium capitalize">{profile.role}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                Account status
              </dt>
              <dd className="mt-1 text-sm font-medium">
                {profile.isBlocked ? "Blocked" : "Active"}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                Member since
              </dt>
              <dd className="mt-1 text-sm font-medium">{formatDate(profile.memberSince)}</dd>
            </div>
          </dl>
          <p className="mt-5 text-xs leading-5 text-muted-foreground">
            Your role, account status, and plan are managed by PizzaHub and cannot be
            changed from this page.
          </p>
        </section>
      </div>
    </main>
  );
}
