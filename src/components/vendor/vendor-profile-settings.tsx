"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  ArrowLeft,
  Loader2,
  RefreshCw,
  Save,
  ShieldCheck,
  Store,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch, ApiError, uploadVendorImage } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { VendorProfile } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

const inputClass =
  "w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:opacity-60";

function VendorProfileForm({
  profile,
  onSaved,
}: {
  profile: VendorProfile;
  onSaved: (profile: VendorProfile) => void;
}) {
  const { refetch } = authClient.useSession();
  const [name, setName] = useState(profile.name);
  const [businessName, setBusinessName] = useState(profile.businessName ?? "");
  const [location, setLocation] = useState(profile.location ?? "");
  const [image, setImage] = useState(profile.image ?? "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function handleAvatarUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const uploaded = await uploadVendorImage(file);
      setImage(uploaded.url);
      toast.success("Profile image uploaded.");
    } catch (caught) {
      toast.error(
        caught instanceof ApiError ? caught.message : "Could not upload profile image.",
      );
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const trimmedName = name.trim();
    const trimmedBusiness = businessName.trim();
    const trimmedLocation = location.trim();

    if (trimmedName.length < 2) {
      setFormError("Owner name must be at least 2 characters.");
      return;
    }
    if (trimmedBusiness.length < 2) {
      setFormError("Business name must be at least 2 characters.");
      return;
    }
    if (trimmedLocation.length < 2) {
      setFormError("Location must be at least 2 characters.");
      return;
    }

    setSaving(true);
    try {
      const response = await apiFetch<{ profile: VendorProfile }>("/vendor/profile", {
        method: "PATCH",
        body: JSON.stringify({
          name: trimmedName,
          businessName: trimmedBusiness,
          location: trimmedLocation,
          image,
        }),
      });
      onSaved(response.profile);
      toast.success("Vendor profile updated.");
      await refetch({ query: { disableCookieCache: true } });
    } catch (caught) {
      const message =
        caught instanceof ApiError ? caught.message : "Your profile could not be updated.";
      setFormError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-muted">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt={businessName || name} className="h-full w-full object-cover" />
          ) : (
            <Store className="size-6 text-muted-foreground" />
          )}
        </div>
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <label
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "inline-flex h-9 cursor-pointer gap-2 px-3",
                uploading && "pointer-events-none opacity-60",
              )}
            >
              {uploading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <UploadCloud className="size-4" />
              )}
              <span>{uploading ? "Uploading…" : "Upload logo / avatar"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={handleAvatarUpload}
                disabled={uploading || saving}
              />
            </label>
            {image ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-9"
                disabled={uploading || saving}
                onClick={() => setImage("")}
              >
                Remove
              </Button>
            ) : null}
          </div>
          <p className="text-xs text-muted-foreground">
            Optional JPEG, PNG, or WebP up to 5 MB.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="vendor-name" className="text-sm font-medium">
            Owner full name
          </label>
          <input
            id="vendor-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={`${inputClass} h-10`}
            maxLength={80}
            disabled={saving}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="vendor-business" className="text-sm font-medium">
            Restaurant / business name
          </label>
          <input
            id="vendor-business"
            type="text"
            value={businessName}
            onChange={(event) => setBusinessName(event.target.value)}
            className={`${inputClass} h-10`}
            maxLength={120}
            disabled={saving}
            required
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="vendor-location" className="text-sm font-medium">
            Kitchen location (area / city)
          </label>
          <input
            id="vendor-location"
            type="text"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            className={`${inputClass} h-10`}
            maxLength={120}
            disabled={saving}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="vendor-email" className="text-sm font-medium">
            Email address
          </label>
          <input
            id="vendor-email"
            type="email"
            value={profile.email}
            className={`${inputClass} h-10 bg-muted/50`}
            readOnly
          />
        </div>
      </div>

      {formError ? (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
        >
          {formError}
        </p>
      ) : null}

      <Button type="submit" className="h-10 gap-2 px-4" disabled={saving || uploading}>
        {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
        {saving ? "Saving…" : "Save vendor profile"}
      </Button>
    </form>
  );
}

export function VendorProfileSettings() {
  const router = useRouter();
  const [profileState, setProfileState] = useState<{
    key: number;
    profile: VendorProfile;
  } | null>(null);
  const [error, setError] = useState<{ key: number; message: string } | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    apiFetch<{ profile: VendorProfile }>("/vendor/profile", { signal: controller.signal })
      .then((response) => {
        setProfileState({ key: reloadToken, profile: response.profile });
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") return;
        if (caught instanceof ApiError && caught.status === 401) {
          router.replace("/login?returnTo=%2Fdashboard%2Fprofile");
          return;
        }
        setError({
          key: reloadToken,
          message:
            caught instanceof ApiError
              ? caught.message
              : "Your vendor profile could not be loaded.",
        });
      });

    return () => controller.abort();
  }, [reloadToken, router]);

  const loading = profileState?.key !== reloadToken && error?.key !== reloadToken;
  const activeError = error?.key === reloadToken ? error.message : null;
  const profile = profileState?.key === reloadToken ? profileState.profile : null;

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10 sm:px-6">
        <div className="h-6 w-32 animate-pulse rounded bg-muted" />
        <div className="h-80 animate-pulse rounded-2xl bg-muted/60" />
      </div>
    );
  }

  if (activeError || !profile) {
    return (
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold">We couldn&apos;t load your vendor profile</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {activeError ?? "Try again in a moment."}
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-5 h-10 gap-2"
          onClick={() => setReloadToken((value) => value + 1)}
        >
          <RefreshCw className="size-4" />
          Try again
        </Button>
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
          Vendor account
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Restaurant profile settings</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Keep your restaurant name, kitchen location, and avatar up to date.
        </p>
      </div>

      <div className="mt-8 grid gap-6">
        <section className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6">
          <div className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Store className="size-4" />
            </span>
            <h2 className="text-lg font-semibold tracking-tight">Kitchen & contact details</h2>
          </div>
          <div className="mt-5">
            <VendorProfileForm
              profile={profile}
              onSaved={(updated) => setProfileState({ key: reloadToken, profile: updated })}
            />
          </div>
        </section>

        <section className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6">
          <div className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <ShieldCheck className="size-4" />
            </span>
            <h2 className="text-lg font-semibold tracking-tight">Account & plan</h2>
          </div>
          <dl className="mt-5 grid gap-4 sm:grid-cols-3">
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">Role</dt>
              <dd className="mt-1 text-sm font-medium capitalize">{profile.role}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                Subscription
              </dt>
              <dd className="mt-1 text-sm font-medium capitalize">
                {profile.isPremium ? "Premium" : "Free"}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                Member since
              </dt>
              <dd className="mt-1 text-sm font-medium">{formatDate(profile.memberSince)}</dd>
            </div>
          </dl>
        </section>
      </div>
    </main>
  );
}
