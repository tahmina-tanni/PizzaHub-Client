"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  RefreshCw,
  UserRound,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { OrderStatusTimeline } from "@/components/orders/order-status-timeline";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch, ApiError } from "@/lib/api";
import { getMenuCategoryLabel } from "@/lib/constants";
import type { VendorOrderView } from "@/lib/types";
import { cn, formatDate, formatDateTime, formatPrice } from "@/lib/utils";

export function VendorOrderDetailSkeleton() {
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-6 lg:grid-cols-[1.3fr_0.7fr]">
      <div className="space-y-4">
        <div className="h-8 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-48 animate-pulse rounded-2xl bg-muted" />
        <div className="h-44 animate-pulse rounded-2xl bg-muted" />
      </div>
      <div className="h-64 animate-pulse rounded-2xl bg-muted" />
    </div>
  );
}

export function VendorOrderDetailView() {
  const params = useParams<{ id: string }>();
  const orderId = params.id;
  const [orderState, setOrderState] = useState<{ key: string; order: VendorOrderView } | null>(
    null,
  );
  const [error, setError] = useState<{ key: string; status: number; message: string } | null>(
    null,
  );
  const [reloadToken, setReloadToken] = useState(0);
  const [deciding, setDeciding] = useState<"accepted" | "rejected" | null>(null);
  const requestKey = `${orderId}:${reloadToken}`;

  useEffect(() => {
    const controller = new AbortController();

    apiFetch<{ order: VendorOrderView }>(`/vendor/orders/${encodeURIComponent(orderId)}`, {
      signal: controller.signal,
    })
      .then((response) => {
        setOrderState({ key: requestKey, order: response.order });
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
  }, [orderId, requestKey]);

  async function decide(decision: "accepted" | "rejected") {
    if (!currentOrder) return;
    setDeciding(decision);
    try {
      const response = await apiFetch<{ order: VendorOrderView }>(
        `/vendor/orders/${encodeURIComponent(currentOrder.id)}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: decision }),
        },
      );
      setOrderState({ key: requestKey, order: response.order });
      toast.success(decision === "accepted" ? "Order accepted." : "Order rejected.");
    } catch (caught) {
      toast.error(
        caught instanceof ApiError ? caught.message : "Could not update order status.",
      );
    } finally {
      setDeciding(null);
    }
  }

  const loading = orderState?.key !== requestKey && error?.key !== requestKey;
  const activeError = error?.key === requestKey ? error : null;
  const currentOrder = orderState?.key === requestKey ? orderState.order : null;

  if (loading) return <VendorOrderDetailSkeleton />;

  if (activeError || !currentOrder) {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center justify-center py-16 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-muted text-2xl">
          🍕
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">
          {activeError?.status === 404 ? "Order not found" : "We couldn't load this order"}
        </h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {activeError?.status === 404
            ? "This order does not exist or does not belong to your vendor account."
            : (activeError?.message ?? "Please try again in a moment.")}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/dashboard/vendor/orders"
            className={cn(buttonVariants({ size: "lg" }), "h-10 px-4")}
          >
            Back to Customer Orders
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
      </div>
    );
  }

  const order = currentOrder;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <Link
        href="/dashboard/vendor/orders"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to Customer Orders
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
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

        <div className="flex flex-wrap items-center gap-2">
          <OrderStatusBadge status={order.status} />
          {order.status === "pending" ? (
            <>
              <Button
                type="button"
                size="sm"
                className="h-9 gap-1.5 bg-emerald-600 px-3 text-white hover:bg-emerald-700"
                disabled={deciding !== null}
                onClick={() => decide("accepted")}
              >
                {deciding === "accepted" ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="size-4" />
                )}
                Accept order
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="h-9 gap-1.5 px-3"
                disabled={deciding !== null}
                onClick={() => decide("rejected")}
              >
                {deciding === "rejected" ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <XCircle className="size-4" />
                )}
                Reject order
              </Button>
            </>
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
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
                {order.item ? (
                  <>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {getMenuCategoryLabel(order.item.category)}
                    </p>
                    <p className="mt-2 text-lg font-semibold text-primary">
                      {formatPrice(order.item.price)}
                    </p>
                  </>
                ) : null}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm">
            <h2 className="text-base font-semibold tracking-tight">Customer & delivery details</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <UserRound className="mt-0.5 size-4 text-primary" />
                <div>
                  <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                    Customer
                  </dt>
                  <dd className="mt-1 text-sm font-medium">
                    {order.customer?.name ?? "Unavailable"}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 size-4 text-primary" />
                <div>
                  <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                    Email
                  </dt>
                  <dd className="mt-1 text-sm font-medium">
                    {order.customer?.email ?? "Unavailable"}
                  </dd>
                </div>
              </div>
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
                    Delivery address
                  </dt>
                  <dd className="mt-1 text-sm font-medium">{order.deliveryAddress}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3 sm:col-span-2">
                <MessageSquare className="mt-0.5 size-4 text-primary" />
                <div>
                  <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                    Customer instructions
                  </dt>
                  <dd className="mt-1 text-sm font-medium">
                    {order.message ?? "No special instructions provided"}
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
              Derived from recorded order timestamps.
            </p>
            <div className="mt-5">
              <OrderStatusTimeline steps={order.timeline} />
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
