"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Crown,
  Loader2,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch, ApiError } from "@/lib/api";
import type { VendorSubscriptionResponse } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

const MAX_WEBHOOK_POLLS = 8;
const POLL_INTERVAL_MS = 2000;

export function VendorPaymentSuccessView() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id")?.trim() ?? "";

  const [state, setState] = useState<{
    loading: boolean;
    error: string | null;
    data: VendorSubscriptionResponse | null;
    attempts: number;
  }>({
    loading: true,
    error: null,
    data: null,
    attempts: 0,
  });
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | null = null;
    let active = true;
    let attempt = 0;

    async function pollStatus() {
      if (!active) return;
      try {
        const data = await apiFetch<VendorSubscriptionResponse>("/vendor/subscription", {
          signal: controller.signal,
        });
        if (!active) return;

        attempt += 1;
        const matchedTx = sessionId
          ? data.transactions.find((tx) => tx.stripeSessionId === sessionId)
          : undefined;
        const terminalFailure =
          matchedTx?.status === "failed" || matchedTx?.status === "refunded";
        const shouldContinuePolling =
          !data.plan.isPremium && !terminalFailure && attempt < MAX_WEBHOOK_POLLS;

        setState({
          loading: false,
          error: null,
          data,
          attempts: attempt,
        });

        if (shouldContinuePolling) {
          timer = setTimeout(pollStatus, POLL_INTERVAL_MS);
        }
      } catch (caught: unknown) {
        if (!active || (caught instanceof Error && caught.name === "AbortError")) return;
        setState({
          loading: false,
          error:
            caught instanceof ApiError
              ? caught.message
              : "Could not verify your subscription status.",
          data: null,
          attempts: attempt,
        });
      }
    }

    void pollStatus();

    return () => {
      active = false;
      controller.abort();
      if (timer) clearTimeout(timer);
    };
  }, [sessionId, refreshTick]);

  const { loading, error, data, attempts } = state;

  if (loading && !data) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border bg-card p-8 text-center shadow-sm">
        <Loader2 className="mx-auto size-10 animate-spin text-primary" />
        <h1 className="mt-4 text-2xl font-semibold">Checking subscription status…</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Waiting for verified payment confirmation from Stripe.
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
        <AlertCircle className="mx-auto size-10 text-destructive" />
        <h1 className="mt-4 text-2xl font-semibold">Unable to confirm status</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error ?? "Please try again."}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            className="gap-2"
            onClick={() => setRefreshTick((value) => value + 1)}
          >
            <RefreshCw className="size-4" />
            Retry check
          </Button>
          <Link
            href="/dashboard/vendor/subscription"
            className={cn(buttonVariants({ variant: "default" }))}
          >
            Back to subscription
          </Link>
        </div>
      </div>
    );
  }

  const matchedTx = sessionId
    ? data.transactions.find((tx) => tx.stripeSessionId === sessionId)
    : undefined;
  const terminalFailure =
    matchedTx?.status === "failed" || matchedTx?.status === "refunded";
  const stillConfirming = !data.plan.isPremium && !terminalFailure && attempts < MAX_WEBHOOK_POLLS;

  if (data.plan.isPremium) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-emerald-500/30 bg-card p-8 text-center shadow-sm">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="size-8" />
        </span>
        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          <Crown className="size-3.5" />
          Premium Activated
        </div>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Welcome to PizzaHub Premium</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your Stripe payment has been verified. You can now publish unlimited active menu items
          {data.plan.subscriptionExpiresAt
            ? ` through ${formatDate(data.plan.subscriptionExpiresAt)}`
            : ""}
          .
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard/vendor/menu" className={cn(buttonVariants({ size: "lg" }))}>
            Manage menu items
          </Link>
          <Link
            href="/dashboard/vendor/subscription"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
          >
            View subscription
          </Link>
        </div>
      </div>
    );
  }

  if (terminalFailure) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-destructive/30 bg-card p-8 text-center shadow-sm">
        <XCircle className="mx-auto size-12 text-destructive" />
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">Payment was not completed</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This checkout session ended with status{" "}
          <span className="font-medium capitalize text-foreground">{matchedTx?.status}</span>. Your
          account remains on the Free plan.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard/vendor/subscription"
            className={cn(buttonVariants({ size: "lg" }))}
          >
            Return to subscription
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl rounded-2xl border bg-card p-8 text-center shadow-sm">
      <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
        {stillConfirming ? (
          <Loader2 className="size-7 animate-spin" />
        ) : (
          <Clock3 className="size-7" />
        )}
      </span>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">
        {stillConfirming
          ? "Confirming payment with Stripe…"
          : "Payment confirmation still pending"}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {stillConfirming
          ? "Your account upgrades automatically as soon as Stripe delivers the verified payment webhook."
          : "We haven't received the confirmed payment webhook yet. Premium activates only after Stripe webhook verification completes."}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button
          type="button"
          variant="outline"
          className="gap-2"
          onClick={() => setRefreshTick((value) => value + 1)}
        >
          <RefreshCw className="size-4" />
          Refresh status
        </Button>
        <Link
          href="/dashboard/vendor/subscription"
          className={cn(buttonVariants({ variant: "default" }))}
        >
          Subscription overview
        </Link>
      </div>
    </div>
  );
}

export function VendorPaymentCancelView() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id")?.trim() ?? "";
  const cancelledRef = useRef<string | null>(null);
  const [closing, setClosing] = useState(Boolean(sessionId));

  useEffect(() => {
    if (!sessionId || cancelledRef.current === sessionId) {
      return;
    }
    cancelledRef.current = sessionId;

    apiFetch<{ cancelled: boolean }>("/vendor/subscription/checkout/cancel", {
      method: "POST",
      body: JSON.stringify({ sessionId }),
    })
      .catch(() => {
        // Ignore cleanup errors; webhook expiry or vendor action handles stale pending checkouts.
      })
      .finally(() => {
        setClosing(false);
      });
  }, [sessionId]);

  return (
    <div className="mx-auto max-w-xl rounded-2xl border bg-card p-8 text-center shadow-sm">
      <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <XCircle className="size-8" />
      </span>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">Checkout cancelled</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        No payment was completed. Your kitchen remains on the Free plan with up to 3 active menu
        items.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/dashboard/vendor/subscription"
          className={cn(buttonVariants({ size: "lg" }))}
          aria-disabled={closing}
        >
          Return to subscription
        </Link>
        <Link
          href="/dashboard"
          className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
