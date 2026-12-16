"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import {
  CalendarClock,
  ChevronDown,
  Loader2,
  MapPin,
  RefreshCw,
  ShoppingBag,
  Store,
} from "lucide-react";
import { toast } from "sonner";
import { MenuItemImage } from "@/components/menu/menu-item-image";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { OrderStatusTimeline } from "@/components/orders/order-status-timeline";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch, ApiError } from "@/lib/api";
import { getMenuCategoryLabel } from "@/lib/constants";
import type { OrderListResult, OrderStats, OrderView } from "@/lib/types";
import { cn, formatDate, formatDateTime, formatPrice } from "@/lib/utils";

const PAGE_SIZE = 10;
const LOGIN_RETURN_TO = "/login?returnTo=%2Fdashboard%2Forders";

const emptyStats: OrderStats = { total: 0, pending: 0, accepted: 0, rejected: 0, cancelled: 0 };

const summary: { key: keyof OrderStats; label: string; accent: string }[] = [
  { key: "total", label: "Total", accent: "text-foreground" },
  { key: "pending", label: "Pending", accent: "text-amber-700 dark:text-amber-300" },
  { key: "accepted", label: "Accepted", accent: "text-emerald-700 dark:text-emerald-300" },
  { key: "rejected", label: "Rejected", accent: "text-destructive" },
  { key: "cancelled", label: "Cancelled", accent: "text-muted-foreground" },
];

export function CustomerOrdersSkeleton() {
  return (
    <div className="space-y-6" aria-hidden>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="h-20 animate-pulse rounded-2xl border bg-muted/60" />
        ))}
      </div>
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-36 animate-pulse rounded-2xl border bg-muted/60" />
        ))}
      </div>
    </div>
  );
}

/** The status-specific decision date, when the order has one. */
function decisionDate(order: OrderView): { label: string; value: string } | null {
  if (order.status === "accepted" && order.acceptedAt) return { label: "Accepted", value: order.acceptedAt };
  if (order.status === "rejected" && order.rejectedAt) return { label: "Rejected", value: order.rejectedAt };
  if (order.status === "cancelled" && order.cancelledAt) return { label: "Cancelled", value: order.cancelledAt };
  return null;
}

function OrderCard({
  order,
  cancelling,
  onCancel,
}: {
  order: OrderView;
  cancelling: boolean;
  onCancel: (order: OrderView) => void;
}) {
  const [timelineOpen, setTimelineOpen] = useState(false);
  const timelineId = useId();
  const decided = decisionDate(order);
  const itemName = order.item?.name ?? "Menu item unavailable";

  return (
    <li className="rounded-2xl border bg-card text-card-foreground shadow-sm">
      <article aria-label={`Order for ${itemName}`} className="p-4 sm:p-5">
        <div className="flex gap-4">
          <div className="relative size-20 shrink-0 overflow-hidden rounded-xl border bg-muted sm:size-24">
            {order.item ? (
              <MenuItemImage
                imageUrl={order.item.imageUrl}
                category={order.item.category}
                name={order.item.name}
                sizes="96px"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-2xl" aria-hidden>
                🍕
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="truncate text-base font-semibold tracking-tight">{itemName}</h2>
                {order.item ? (
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {getMenuCategoryLabel(order.item.category)}
                  </p>
                ) : null}
              </div>
              <OrderStatusBadge status={order.status} />
            </div>

            <p className="mt-2 flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
              <Store className="size-3.5 shrink-0" aria-hidden />
              <span className="truncate">
                {order.vendor?.name ?? "Vendor unavailable"}
                {order.vendor?.location ? ` · ${order.vendor.location}` : ""}
              </span>
            </p>

            <p className="mt-1 text-sm">
              <span className="text-muted-foreground">Amount </span>
              <span className="font-semibold">{order.item ? formatPrice(order.item.price) : "—"}</span>
            </p>
          </div>
        </div>

        <dl className="mt-4 grid gap-3 rounded-xl bg-muted/40 p-3 text-xs sm:grid-cols-3">
          <div>
            <dt className="text-muted-foreground">Placed</dt>
            <dd className="mt-0.5 font-medium">{formatDateTime(order.createdAt)}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1 text-muted-foreground">
              <CalendarClock className="size-3" aria-hidden />
              Delivery date
            </dt>
            <dd className="mt-0.5 font-medium">{formatDate(order.deliveryDate)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">{decided ? decided.label : "Status"}</dt>
            <dd className="mt-0.5 font-medium">
              {decided ? formatDateTime(decided.value) : "Waiting for the vendor"}
            </dd>
          </div>
          <div className="sm:col-span-3">
            <dt className="flex items-center gap-1 text-muted-foreground">
              <MapPin className="size-3" aria-hidden />
              Delivery address
            </dt>
            <dd className="mt-0.5 break-words font-medium">{order.deliveryAddress}</dd>
          </div>
        </dl>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 gap-1.5 px-2"
            aria-expanded={timelineOpen}
            aria-controls={timelineId}
            onClick={() => setTimelineOpen((open) => !open)}
          >
            <ChevronDown
              className={cn("size-4 transition-transform", timelineOpen && "rotate-180")}
              aria-hidden
            />
            {timelineOpen ? "Hide status timeline" : "Show status timeline"}
          </Button>

          <div className="flex items-center gap-2">
            {order.status === "pending" ? (
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="h-8 gap-1.5 px-3"
                disabled={cancelling}
                onClick={() => onCancel(order)}
              >
                {cancelling ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
                {cancelling ? "Cancelling…" : "Cancel order"}
              </Button>
            ) : null}
            <Link
              href={`/dashboard/orders/${order.id}`}
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-8 px-3")}
              aria-label={`View details for order of ${itemName}`}
            >
              View details
            </Link>
          </div>
        </div>

        {/* Always rendered so `aria-controls` references an existing element. */}
        <div
          id={timelineId}
          hidden={!timelineOpen}
          className={timelineOpen ? "mt-4 border-t pt-4" : undefined}
        >
          {timelineOpen ? <OrderStatusTimeline steps={order.timeline} /> : null}
        </div>
      </article>
    </li>
  );
}

export function CustomerOrdersView() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [reloadToken, setReloadToken] = useState(0);
  const [result, setResult] = useState<{ key: string; data: OrderListResult } | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const requestKey = `${page}:${reloadToken}`;

  useEffect(() => {
    const controller = new AbortController();

    apiFetch<OrderListResult>(`/orders?page=${page}&limit=${PAGE_SIZE}`, {
      signal: controller.signal,
    })
      .then((data) => setResult({ key: requestKey, data }))
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") return;
        if (caught instanceof ApiError && caught.status === 401) {
          router.replace(LOGIN_RETURN_TO);
          return;
        }
        setError({
          key: requestKey,
          message:
            caught instanceof ApiError ? caught.message : "Your orders could not be loaded.",
        });
      });

    return () => controller.abort();
  }, [page, requestKey, router]);

  async function cancelOrder(order: OrderView) {
    if (order.status !== "pending") return;
    const name = order.item?.name ?? "this item";
    if (!window.confirm(`Cancel your pending order for ${name}?`)) return;

    setCancellingId(order.id);
    try {
      const response = await apiFetch<{ order: OrderView }>(
        `/orders/${encodeURIComponent(order.id)}/cancel`,
        { method: "PATCH" },
      );
      // Apply the server's updated order in place to avoid a reload flash.
      setResult((current) => {
        if (!current) return current;
        const wasPending = current.data.orders.some(
          (entry) => entry.id === order.id && entry.status === "pending",
        );
        return {
          ...current,
          data: {
            ...current.data,
            orders: current.data.orders.map((entry) =>
              entry.id === order.id ? response.order : entry,
            ),
            stats:
              wasPending && response.order.status === "cancelled"
                ? {
                    ...current.data.stats,
                    pending: Math.max(0, current.data.stats.pending - 1),
                    cancelled: current.data.stats.cancelled + 1,
                  }
                : current.data.stats,
          },
        };
      });
      toast.success("Order cancelled.");
    } catch (caught) {
      toast.error(
        caught instanceof ApiError ? caught.message : "The order could not be cancelled.",
      );
      // Re-sync in case the vendor decided the order in the meantime.
      if (caught instanceof ApiError && caught.status === 409) {
        setReloadToken((value) => value + 1);
      }
    } finally {
      setCancellingId(null);
    }
  }

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const activeError = error?.key === requestKey ? error.message : null;
  const data = result?.key === requestKey ? result.data : null;
  const stats = data?.stats ?? emptyStats;
  const orders = data?.orders ?? [];
  const pagination = data?.pagination;

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
            Customer
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">My orders</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Every order you have placed, with its vendor, delivery date and live status.
            Pending orders can be cancelled until the vendor responds.
          </p>
        </div>
        <Link
          href="/menu"
          className={cn(buttonVariants({ size: "lg" }), "h-10 shrink-0 gap-2 px-4")}
        >
          <ShoppingBag className="size-4" aria-hidden />
          Order more
        </Link>
      </div>

      <div className="mt-8" aria-live="polite" aria-busy={loading}>
        {loading ? (
          <>
            <span className="sr-only">Loading your orders…</span>
            <CustomerOrdersSkeleton />
          </>
        ) : activeError ? (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
            <h2 className="text-lg font-semibold">We couldn&apos;t load your orders</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{activeError}</p>
            <Button
              type="button"
              variant="outline"
              className="mt-5 h-10 gap-2"
              onClick={() => setReloadToken((value) => value + 1)}
            >
              <RefreshCw className="size-4" aria-hidden />
              Try again
            </Button>
          </div>
        ) : (
          <>
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {summary.map((entry) => (
                <div
                  key={entry.key}
                  className="rounded-2xl border bg-card p-4 text-card-foreground shadow-sm"
                >
                  <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                    {entry.label}
                  </dt>
                  <dd className={cn("mt-1 text-2xl font-semibold", entry.accent)}>
                    {stats[entry.key]}
                  </dd>
                </div>
              ))}
            </dl>

            {orders.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed bg-card p-10 text-center">
                <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-xl" aria-hidden>
                  🍕
                </span>
                <h2 className="mt-4 text-lg font-semibold">No orders yet</h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                  Your orders will appear here once you place your first PizzaHub order.
                </p>
                <Link
                  href="/menu"
                  className={cn(buttonVariants({ size: "lg" }), "mt-5 h-10 px-4")}
                >
                  Browse the menu
                </Link>
              </div>
            ) : (
              <ul className="mt-6 space-y-4">
                {orders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    cancelling={cancellingId === order.id}
                    onCancel={cancelOrder}
                  />
                ))}
              </ul>
            )}

            {pagination && pagination.totalPages > 1 ? (
              <nav aria-label="Order pages" className="mt-6 flex items-center justify-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="h-9"
                  disabled={!pagination.hasPrevious}
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                >
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  className="h-9"
                  disabled={!pagination.hasNext}
                  onClick={() => setPage((value) => value + 1)}
                >
                  Next
                </Button>
              </nav>
            ) : null}
          </>
        )}
      </div>
    </main>
  );
}
