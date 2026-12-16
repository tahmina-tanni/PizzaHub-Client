"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Crown, Info, MapPin, RefreshCw, Store } from "lucide-react";
import { MenuItemImage } from "@/components/menu/menu-item-image";
import { OrderForm } from "@/components/orders/order-form";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch, ApiError } from "@/lib/api";
import { authClient, isSigningOut } from "@/lib/auth-client";
import { getMenuCategoryLabel } from "@/lib/constants";
import type { PublicMenuItem } from "@/lib/types";
import { cn, formatPrice } from "@/lib/utils";

export function MenuDetailSkeleton() {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.25fr_0.75fr]">
      <div className="space-y-4">
        <div className="aspect-[4/3] animate-pulse rounded-3xl bg-muted" />
        <div className="h-8 w-1/2 animate-pulse rounded bg-muted" />
        <div className="h-4 w-full animate-pulse rounded bg-muted" />
        <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
      </div>
      <div className="h-72 animate-pulse rounded-2xl bg-muted" />
    </div>
  );
}

export function MenuDetailRoute() {
  const params = useParams<{ id: string }>();
  const itemId = params.id;
  const router = useRouter();
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const [item, setItem] = useState<{ key: string; item: PublicMenuItem } | null>(null);
  const [error, setError] = useState<{
    key: string;
    status: number;
    message: string;
  } | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const requestKey = `${itemId}:${reloadToken}`;

  useEffect(() => {
    if (!sessionPending && !session && !isSigningOut()) {
      router.replace(
        `/login?returnTo=${encodeURIComponent(`/menu/${itemId}`)}`,
      );
    }
  }, [sessionPending, session, router, itemId]);

  useEffect(() => {
    if (!session) return;
    const controller = new AbortController();

    apiFetch<{ item: PublicMenuItem }>(`/menu/${encodeURIComponent(itemId)}`, {
      signal: controller.signal,
    })
      .then((response) => {
        setItem({ key: requestKey, item: response.item });
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") return;
        setError({
          key: requestKey,
          status: caught instanceof ApiError ? caught.status : 500,
          message:
            caught instanceof ApiError
              ? caught.message
              : "The menu item could not be loaded.",
        });
      });

    return () => controller.abort();
  }, [session, itemId, requestKey]);

  const loading = item?.key !== requestKey && error?.key !== requestKey;
  const activeError = error?.key === requestKey ? error : null;
  const currentItem = item?.key === requestKey ? item.item : null;

  if (sessionPending || !session || loading) return <MenuDetailSkeleton />;

  if (activeError || !currentItem) {
    const notFound = activeError?.status === 404;
    return (
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        {/* The response status is already 200 once the page streams; keep a
            missing item out of search indexes like a 404. Malformed ids get a
            real 404 from src/proxy.ts. */}
        {notFound ? <meta name="robots" content="noindex" /> : null}
        <span className="flex size-14 items-center justify-center rounded-full bg-muted text-2xl">
          🍕
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">
          {notFound ? "This item is no longer available" : "We couldn't load this item"}
        </h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {notFound
            ? "It may have been paused by the vendor or is awaiting approval. Browse the menu for other options."
            : (activeError?.message ?? "Please try again in a moment.")}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href="/menu" className={cn(buttonVariants({ size: "lg" }), "h-10 px-4")}>
            Back to menu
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

  const role = session?.user?.role;

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href="/menu"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to menu
      </Link>

      <div className="mt-5 grid animate-in fade-in slide-in-from-bottom-2 gap-8 lg:grid-cols-[1.25fr_0.75fr]">
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border bg-muted shadow-sm">
            <MenuItemImage
              imageUrl={currentItem.imageUrl}
              category={currentItem.category}
              name={currentItem.name}
              loading="eager"
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="transition-transform duration-500 hover:scale-[1.02]"
            />
            <span className="absolute left-4 top-4 rounded-full bg-background/90 px-3 py-1 text-xs font-medium shadow-sm backdrop-blur">
              {getMenuCategoryLabel(currentItem.category)}
            </span>
          </div>

          <div className="mt-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{currentItem.name}</h1>
              <p className="text-2xl font-semibold text-primary">{formatPrice(currentItem.price)}</p>
            </div>
            <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted-foreground sm:text-base">
              {currentItem.description}
            </p>

            <dl className="mt-6 grid gap-4 rounded-2xl border bg-card p-5 text-sm shadow-sm sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <Store className="mt-0.5 size-4 text-primary" />
                <div>
                  <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                    Vendor
                  </dt>
                  <dd className="mt-1 flex flex-wrap items-center gap-2 font-medium">
                    <span>{currentItem.vendor.name}</span>
                    {currentItem.vendor.isPremium ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                        <Crown className="size-3" />
                        Premium
                      </span>
                    ) : null}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 text-primary" />
                <div>
                  <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                    Location
                  </dt>
                  <dd className="mt-1 font-medium">
                    {currentItem.location ?? currentItem.vendor.location ?? "Not provided"}
                  </dd>
                </div>
              </div>
            </dl>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6">
            <h2 className="text-lg font-semibold tracking-tight">Order this pizza</h2>

            {role !== "customer" ? (
              <div className="mt-4 flex items-start gap-3 rounded-lg border bg-muted/50 p-4 text-sm">
                <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <p className="text-muted-foreground">
                  You are signed in as a {role}. Customer ordering is only available to
                  customer accounts, so the order form is hidden.
                </p>
              </div>
            ) : (
              <div className="mt-4">
                <OrderForm item={currentItem} />
              </div>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
