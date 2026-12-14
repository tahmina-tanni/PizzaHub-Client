"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Crown,
  Loader2,
  Receipt,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch, ApiError } from "@/lib/api";
import { FREE_ACTIVE_ITEM_LIMIT } from "@/lib/constants";
import type {
  CreateCheckoutSessionResult,
  TransactionStatus,
  VendorSubscriptionResponse,
} from "@/lib/types";
import { cn, formatCurrency, formatDate, formatDateTime } from "@/lib/utils";

const transactionStatusStyles: Record<TransactionStatus, string> = {
  succeeded:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  pending: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  failed: "border-destructive/30 bg-destructive/10 text-destructive",
  refunded: "border-border bg-muted text-muted-foreground",
};

function formatPremiumPriceLabel(data: VendorSubscriptionResponse): string {
  if (!data.premiumPrice) {
    return "Stripe Checkout";
  }
  const formatted = formatCurrency(data.premiumPrice.amount, data.premiumPrice.currency);
  if (data.premiumPrice.mode === "subscription") {
    return `${formatted} / ${data.premiumPrice.interval ?? "month"}`;
  }
  return `${formatted} / ${data.premiumPrice.periodDays} days`;
}

export function VendorSubscriptionView() {
  const [result, setResult] = useState<{
    key: number;
    data: VendorSubscriptionResponse;
  } | null>(null);
  const [error, setError] = useState<{ key: number; message: string } | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [checkoutPending, setCheckoutPending] = useState(false);
  const [cancellingPending, setCancellingPending] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    apiFetch<VendorSubscriptionResponse>("/vendor/subscription", {
      signal: controller.signal,
    })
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

  async function handleUpgradeClick() {
    if (checkoutPending) return;
    setCheckoutPending(true);
    try {
      const checkout = await apiFetch<CreateCheckoutSessionResult>(
        "/vendor/subscription/checkout",
        {
          method: "POST",
          body: JSON.stringify({}),
        },
      );
      window.location.assign(checkout.checkoutUrl);
    } catch (caught: unknown) {
      const message =
        caught instanceof ApiError
          ? caught.message
          : "Could not start Stripe Checkout. Please try again.";
      toast.error(message);
      setCheckoutPending(false);
      setReloadToken((value) => value + 1);
    }
  }

  async function handleCancelPending(sessionId: string) {
    if (cancellingPending) return;
    setCancellingPending(true);
    try {
      await apiFetch<{ cancelled: boolean }>("/vendor/subscription/checkout/cancel", {
        method: "POST",
        body: JSON.stringify({ sessionId }),
      });
      toast.info("Pending checkout cancelled. You can start a new checkout anytime.");
      setReloadToken((value) => value + 1);
    } catch (caught: unknown) {
      toast.error(
        caught instanceof ApiError
          ? caught.message
          : "Could not cancel the pending checkout session.",
      );
    } finally {
      setCancellingPending(false);
    }
  }

  const loading = result?.key !== reloadToken && error?.key !== reloadToken;
  const activeError = error?.key === reloadToken ? error.message : null;
  const details = result?.key === reloadToken ? result.data : null;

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

  if (activeError || !details) {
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

  const { plan, checkoutConfigured, hasPendingCheckout, transactions } = details;
  const activeLimit = plan.activeLimit ?? FREE_ACTIVE_ITEM_LIMIT;
  const pendingTxWithSession = transactions.find(
    (tx) => tx.status === "pending" && Boolean(tx.stripeSessionId),
  );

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
      priceLabel: formatPremiumPriceLabel(details),
      description: "Unlock unlimited active menu items and showcase a Premium vendor badge.",
      features: [
        "Unlimited active menu items",
        "Premium vendor badge on menu listings",
        "Featured homepage placement",
        "All Free dashboard & order features",
      ],
    },
  ];

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
          Vendor subscription
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Subscription plan</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Monitor your active menu item allowance, upgrade via Stripe Checkout, and review your
          billing history.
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
                  ? `Unlimited active items (${plan.activeItemCount} currently active)${
                      plan.subscriptionExpiresAt
                        ? ` · Renews/expires ${formatDate(plan.subscriptionExpiresAt)}`
                        : ""
                    }.`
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
              <Button
                type="button"
                className="h-10 gap-2 px-4"
                disabled={checkoutPending || !checkoutConfigured || hasPendingCheckout}
                onClick={handleUpgradeClick}
              >
                {checkoutPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Redirecting…
                  </>
                ) : (
                  <>
                    <Sparkles className="size-4" />
                    Upgrade to Premium
                  </>
                )}
              </Button>
            ) : null}
          </div>
        </div>

        {!plan.isPremium && !checkoutConfigured ? (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-800 dark:text-amber-200">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>
              Stripe Checkout is not configured in this environment yet. Contact the administrator
              to enable live subscription checkout.
            </span>
          </div>
        ) : null}

        {!plan.isPremium && hasPendingCheckout ? (
          <div className="mt-4 flex flex-col gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-800 sm:flex-row sm:items-center sm:justify-between dark:text-amber-200">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>
                A checkout session is already pending confirmation. Once Stripe completes or expires
                the session, your plan status will update automatically.
              </span>
            </div>
            {pendingTxWithSession?.stripeSessionId ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0 bg-background/80"
                disabled={cancellingPending}
                onClick={() => handleCancelPending(pendingTxWithSession.stripeSessionId!)}
              >
                {cancellingPending ? "Cancelling…" : "Cancel pending checkout"}
              </Button>
            ) : null}
          </div>
        ) : null}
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
                    disabled={checkoutPending || !checkoutConfigured || hasPendingCheckout}
                    onClick={handleUpgradeClick}
                  >
                    {checkoutPending ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Redirecting to Stripe…
                      </>
                    ) : (
                      <>
                        Upgrade to Premium
                        <ArrowRight className="size-4" />
                      </>
                    )}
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

      <section className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Payment history</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Your subscription checkout attempts and verified Stripe payments.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => setReloadToken((value) => value + 1)}
          >
            <RefreshCw className="size-3.5" />
            Refresh
          </Button>
        </div>

        {transactions.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed p-8 text-center">
            <Receipt className="mx-auto size-6 text-muted-foreground" />
            <p className="mt-2 text-sm font-medium">No subscription payments yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Completed and pending Premium subscription checkouts will appear here.
            </p>
          </div>
        ) : (
          <ul className="mt-4 space-y-2.5">
            {transactions.map((tx) => (
              <li
                key={tx.id}
                className="flex flex-col gap-2 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold capitalize">{tx.plan} subscription</span>
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize",
                        transactionStatusStyles[tx.status],
                      )}
                    >
                      {tx.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-muted-foreground">
                    <span>Created {formatDateTime(tx.createdAt)}</span>
                    {tx.paidAt ? <span>Paid {formatDateTime(tx.paidAt)}</span> : null}
                    {tx.stripeSessionId ? (
                      <span className="truncate font-mono text-[11px]">
                        Session: {tx.stripeSessionId}
                      </span>
                    ) : null}
                  </div>
                </div>
                <p className="shrink-0 text-sm font-semibold text-primary">
                  {formatCurrency(tx.amount, tx.currency)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
