"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Check, Crown, RefreshCw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch, ApiError } from "@/lib/api";
import { FREE_ACTIVE_ITEM_LIMIT } from "@/lib/constants";
import type { VendorOverview } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

const plans = [
  {
    name: "Free",
    badge: "Current default",
    priceLabel: "৳0 / month",
    description: "Everything you need to start listing signature pies and receiving orders.",
    features: [
      `Up to ${FREE_ACTIVE_ITEM_LIMIT} active menu items on the public menu`,
      "Full vendor dashboard & order inbox",
      "Accept or reject customer orders",
      "ImgBB menu image uploads",
    ],
  },
  {
    name: "Premium",
    badge: "Best for growing kitchens",
    priceLabel: "Stripe Checkout (Phase 7)",
    description: "Unlock unlimited active menu items and boost visibility across PizzaHub.",
    features: [
      "Unlimited active menu items",
      "Premium vendor badge on menu listings",
      "Featured homepage placement",
      "All Free dashboard & order features",
    ],
  },
];

export function VendorSubscriptionView() {
  const [result, setResult] = useState<{ key: number; data: VendorOverview } | null>(null);
  const [error, setError] = useState<{ key: number; message: string } | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    apiFetch<VendorOverview>("/vendor/overview", { signal: controller.signal })
      .then((data) => {
        setResult({ key: reloadToken, data });
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") return;
        setError({
          key: reloadToken,
          message:
            caught instanceof ApiError
              ? caught.message
              : "Subscription details could not be loaded.",
        });
      });

    return () => controller.abort();
  }, [reloadToken]);

  function handleUpgradeClick() {
    toast.info("Stripe Checkout for Premium upgrades will be enabled in Phase 7.");
  }

  const loading = result?.key !== reloadToken && error?.key !== reloadToken;
  const activeError = error?.key === reloadToken ? error.message : null;
  const overview = result?.key === reloadToken ? result.data : null;

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <div className="h-24 animate-pulse rounded-2xl bg-muted/60" />
        <div className="grid gap-6 md:grid-cols-2">
          <div className="h-72 animate-pulse rounded-2xl bg-muted/60" />
          <div className="h-72 animate-pulse rounded-2xl bg-muted/60" />
        </div>
      </div>
    );
  }

  if (activeError || !overview) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
        <h2 className="text-lg font-semibold">We couldn&apos;t load your subscription</h2>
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
      </div>
    );
  }

  const { plan } = overview;
  const activeLimit = plan.activeLimit ?? FREE_ACTIVE_ITEM_LIMIT;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
          Vendor subscription
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Subscription plan</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Monitor your active menu item allowance and compare Free vs Premium benefits.
        </p>
      </div>

      <section className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Crown className="size-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold capitalize">
                  {plan.isPremium ? "Premium Plan" : "Free Plan"}
                </h2>
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                  Active
                </span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {plan.isPremium
                  ? `Unlimited active items${plan.subscriptionExpiresAt ? ` · Renews/expires ${formatDate(plan.subscriptionExpiresAt)}` : ""}.`
                  : `Using ${plan.activeItemCount} of ${activeLimit} active menu item slots.`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/dashboard/vendor/menu"
              className={cn(buttonVariants({ variant: "outline" }), "h-10 px-4")}
            >
              Manage active items
            </Link>
            {!plan.isPremium ? (
              <Button type="button" className="h-10 gap-2 px-4" onClick={handleUpgradeClick}>
                <Sparkles className="size-4" />
                Upgrade to Premium
              </Button>
            ) : null}
          </div>
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        {plans.map((tier) => {
          const isCurrent =
            (tier.name === "Premium" && plan.isPremium) ||
            (tier.name === "Free" && !plan.isPremium);
          return (
            <section
              key={tier.name}
              className={cn(
                "flex flex-col justify-between rounded-2xl border bg-card p-6 text-card-foreground shadow-sm",
                tier.name === "Premium" && "border-primary/40 ring-1 ring-primary/15",
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xl font-semibold">{tier.name}</h3>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-xs font-medium",
                      isCurrent
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {isCurrent ? "Your plan" : tier.badge}
                  </span>
                </div>
                <p className="mt-2 text-lg font-semibold text-primary">{tier.priceLabel}</p>
                <p className="mt-2 text-sm text-muted-foreground">{tier.description}</p>

                <ul className="mt-5 space-y-2.5 text-sm">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4">
                {tier.name === "Premium" && !plan.isPremium ? (
                  <Button
                    type="button"
                    className="h-10 w-full gap-2"
                    onClick={handleUpgradeClick}
                  >
                    Upgrade to Premium
                    <ArrowRight className="size-4" />
                  </Button>
                ) : (
                  <div className="rounded-xl border bg-muted/40 px-4 py-2.5 text-center text-xs font-medium text-muted-foreground">
                    {isCurrent ? "Currently active on your account" : "Included in your plan"}
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
