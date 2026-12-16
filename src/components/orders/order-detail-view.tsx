"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Loader2,
  MapPin,
  MessageSquare,
  RefreshCw,
  Store,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { OrderStatusTimeline } from "@/components/orders/order-status-timeline";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch, ApiError } from "@/lib/api";
import { authClient, isSigningOut } from "@/lib/auth-client";
import type { OrderView } from "@/lib/types";
import { cn, formatDate, formatDateTime, formatPrice } from "@/lib/utils";

export function OrderDetailSkeleton() {
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[1.3fr_0.7fr]">
      <div className="space-y-4">
        <div className="h-8 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-48 animate-pulse rounded-2xl bg-muted" />
        <div className="h-40 animate-pulse rounded-2xl bg-muted" />
      </div>
      <div className="h-64 animate-pulse rounded-2xl bg-muted" />
    </div>
  );
}

export function OrderDetailRoute() {
  const params = useParams<{ id: string }>();
  const orderId = params.id;
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [orderState, setOrder] = useState<{ key: string; order: OrderView } | null>(null);
  const [error, setError] = useState<{
    key: string;
    status: number;
    message: string;
  } | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [cancelling, setCancelling] = useState(false);
  const requestKey = `${orderId}:${reloadToken}`;

  useEffect(() => {
    if (!isPending && !session && !isSigningOut()) {
      router.replace(
        `/login?returnTo=${encodeURIComponent(`/dashboard/orders/${orderId}`)}`,
      );
    }
  }, [isPending, session, router, orderId]);

  useEffect(() => {
    if (!session) return;
    const controller = new AbortController();

    apiFetch<{ order: OrderView }>(`/orders/${encodeURIComponent(orderId)}`, {
      signal: controller.signal,
    })
      .then((response) => {
        setOrder({ key: requestKey, order: response.order });
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") return;
        setError({
          key: requestKey,
          status: caught instanceof ApiError ? caught.status : 500,
          message:
            caught instanceof ApiError ? caught.message : "This order could not be loaded.",
        });
      });

    return () => controller.abort();
  }, [session, orderId, requestKey]);

  const loading = orderState?.key !== requestKey && error?.key !== requestKey;
  const activeError = error?.key === requestKey ? error : null;
  const currentOrder = orderState?.key === requestKey ? orderState.order : null;

  async function cancelOrder() {
    if (!currentOrder) return;
    if (!window.confirm("Cancel this pending order?")) return;

    setCancelling(true);
    try {
      const response = await apiFetch<{ order: OrderView }>(
        `/orders/${currentOrder.id}/cancel`,
        { method: "PATCH" },
      );
      setOrder({ key: requestKey, order: response.order });
      toast.success("Order cancelled.");
    } catch (caught) {
      toast.error(
        caught instanceof ApiError ? caught.message : "The order could not be cancelled.",
      );
    } finally {
      setCancelling(false);
    }
  }

  if (loading || isPending || !session) return <OrderDetailSkeleton />;

  if (activeError || !currentOrder) {
    return (
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-muted text-2xl">
          🍕
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">
          {activeError?.status === 404 ? "Order not found" : "We couldn't load this order"}
        </h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {activeError?.status === 404
            ? "This order either does not exist or does not belong to your account."
            : (activeError?.message ?? "Please try again in a moment.")}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/dashboard/orders"
            className={cn(buttonVariants({ size: "lg" }), "h-10 px-4")}
          >
            Back to my orders
          </Link>
          {activeError?.status !== 404 ? (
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

  const order = currentOrder;

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href="/dashboard/orders"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to my orders
      </Link>

      <div className="mt-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            Order #{order.id.slice(-6).toUpperCase()}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            {order.item?.name ?? "Menu item unavailable"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Placed {formatDateTime(order.createdAt)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <OrderStatusBadge status={order.status} />
          {order.status === "pending" ? (
            <Button
              type="button"
              variant="destructive"
              className="h-9 gap-1.5 px-3"
              disabled={cancelling}
              onClick={cancelOrder}
            >
              {cancelling ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <XCircle className="size-4" />
              )}
              Cancel order
            </Button>
          ) : null}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-4">
          <section className="overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm">
            <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
              <div className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl border bg-muted sm:size-28 sm:aspect-auto">
                {order.item?.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={order.item.imageUrl}
                    alt={order.item.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-3xl">🍕</div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-semibold">
                  {order.item?.name ?? "Menu item unavailable"}
                </h2>
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Store className="size-3.5" />
                  {order.vendor?.name ?? "Vendor unavailable"}
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                  <MapPin className="size-3.5" />
                  {order.vendor?.location ?? "Location not provided"}
                </p>
                {order.item ? (
                  <p className="mt-3 text-lg font-semibold text-primary">
                    {formatPrice(order.item.price)}
                  </p>
                ) : null}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm">
            <h2 className="text-base font-semibold tracking-tight">Delivery details</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <CalendarDays className="mt-0.5 size-4 text-primary" />
                <div>
                  <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                    Delivery date
                  </dt>
                  <dd className="mt-1 text-sm font-medium">{formatDate(order.deliveryDate)}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 text-primary" />
                <div>
                  <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                    Address
                  </dt>
                  <dd className="mt-1 text-sm font-medium">{order.deliveryAddress}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3 sm:col-span-2">
                <MessageSquare className="mt-0.5 size-4 text-primary" />
                <div>
                  <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                    Message
                  </dt>
                  <dd className="mt-1 text-sm font-medium">
                    {order.message ?? "No message provided"}
                  </dd>
                </div>
              </div>
            </dl>
          </section>
        </div>

        <aside>
          <section className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm">
            <h2 className="text-base font-semibold tracking-tight">Status timeline</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Derived from your order&apos;s recorded timestamps.
            </p>
            <div className="mt-5">
              <OrderStatusTimeline steps={order.timeline} />
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
