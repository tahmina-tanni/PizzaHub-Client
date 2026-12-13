"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  RefreshCw,
  UserRound,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch, ApiError } from "@/lib/api";
import type { OrderStatus } from "@/lib/constants";
import type { OrderStats, VendorOrderListResult, VendorOrderView } from "@/lib/types";
import { cn, formatDate, formatDateTime, formatPrice } from "@/lib/utils";

type OrderFilter = "all" | OrderStatus;

const statusTabs: Array<{ value: OrderFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
];

const emptyStats: OrderStats = {
  total: 0,
  pending: 0,
  accepted: 0,
  rejected: 0,
  cancelled: 0,
};

export function VendorOrdersInbox() {
  const [status, setStatus] = useState<OrderFilter>("all");
  const [page, setPage] = useState(1);
  const [reloadToken, setReloadToken] = useState(0);
  const [result, setResult] = useState<{ key: string; data: VendorOrderListResult } | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(null);
  const [deciding, setDeciding] = useState<{ id: string; decision: "accepted" | "rejected" } | null>(
    null,
  );

  const requestKey = useMemo(
    () => `${status}:${page}:${reloadToken}`,
    [status, page, reloadToken],
  );

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      status,
      page: String(page),
      limit: "10",
    });

    apiFetch<VendorOrderListResult>(`/vendor/orders?${params.toString()}`, {
      signal: controller.signal,
    })
      .then((data) => {
        setResult({ key: requestKey, data });
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") return;
        setError({
          key: requestKey,
          message:
            caught instanceof ApiError
              ? caught.message
              : "Customer orders could not be loaded.",
        });
      });

    return () => controller.abort();
  }, [status, page, requestKey]);

  async function decideOrder(order: VendorOrderView, decision: "accepted" | "rejected") {
    setDeciding({ id: order.id, decision });
    try {
      await apiFetch<{ order: VendorOrderView }>(
        `/vendor/orders/${encodeURIComponent(order.id)}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: decision }),
        },
      );
      toast.success(decision === "accepted" ? "Order accepted." : "Order rejected.");
      setReloadToken((value) => value + 1);
    } catch (caught) {
      toast.error(
        caught instanceof ApiError ? caught.message : "Could not update the order status.",
      );
    } finally {
      setDeciding(null);
    }
  }

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const activeError = error?.key === requestKey ? error.message : null;
  const data = result?.key === requestKey ? result.data : null;
  const stats = data?.stats ?? emptyStats;
  const orders = data?.orders ?? [];
  const pagination = data?.pagination;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
          Vendor inbox
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Customer orders</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Review incoming pizza orders, check delivery schedules and instructions, and
          accept or reject pending requests.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 rounded-2xl border bg-card p-4 shadow-sm">
        {statusTabs.map((tab) => {
          const active = status === tab.value;
          const count = tab.value === "all" ? stats.total : stats[tab.value];
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => {
                setStatus(tab.value);
                setPage(1);
              }}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[11px] tabular-nums",
                  active ? "bg-primary-foreground/20 text-primary-foreground" : "bg-muted",
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-32 animate-pulse rounded-2xl border bg-muted/60" />
          ))}
        </div>
      ) : activeError ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
          <h2 className="text-lg font-semibold">We couldn&apos;t load customer orders</h2>
          <p className="mt-2 text-sm text-muted-foreground">{activeError}</p>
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
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card p-10 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-xl">
            📦
          </span>
          <h2 className="mt-4 text-lg font-semibold">No orders in this view</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {status === "all"
              ? "Orders placed by customers for your approved menu items will appear here."
              : `You currently have no ${status} orders.`}
          </p>
        </div>
      ) : (
        <>
          <ul className="space-y-3">
            {orders.map((order) => {
              const isBusy = deciding?.id === order.id;
              return (
                <li
                  key={order.id}
                  className="rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-5"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                    <div className="flex min-w-0 flex-1 items-start gap-4">
                      <div className="size-16 shrink-0 overflow-hidden rounded-xl border bg-muted">
                        {order.item?.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={order.item.imageUrl}
                            alt={order.item.name}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xl">
                            🍕
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base font-semibold">
                            {order.item?.name ?? "Menu item unavailable"}
                          </h2>
                          <OrderStatusBadge status={order.status} />
                          {order.item ? (
                            <span className="text-sm font-semibold text-primary">
                              {formatPrice(order.item.price)}
                            </span>
                          ) : null}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <UserRound className="size-3.5" />
                            {order.customer?.name ?? "Customer unavailable"}
                          </span>
                          {order.customer?.email ? (
                            <span className="inline-flex items-center gap-1">
                              <Mail className="size-3.5" />
                              {order.customer.email}
                            </span>
                          ) : null}
                        </div>

                        <p className="inline-flex items-start gap-1 text-xs text-muted-foreground">
                          <MapPin className="mt-0.5 size-3.5 shrink-0" />
                          <span>
                            Delivery {formatDate(order.deliveryDate)} · {order.deliveryAddress}
                          </span>
                        </p>

                        {order.message ? (
                          <p className="rounded-lg bg-muted/60 px-2.5 py-1.5 text-xs text-foreground/90">
                            &ldquo;{order.message}&rdquo;
                          </p>
                        ) : null}

                        <p className="text-[11px] text-muted-foreground">
                          Requested {formatDateTime(order.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-3 lg:border-t-0 lg:pt-0">
                      {order.status === "pending" ? (
                        <>
                          <Button
                            type="button"
                            size="sm"
                            className="h-8 gap-1.5 bg-emerald-600 px-3 text-white hover:bg-emerald-700"
                            disabled={isBusy}
                            onClick={() => decideOrder(order, "accepted")}
                          >
                            {isBusy && deciding?.decision === "accepted" ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="size-3.5" />
                            )}
                            Accept
                          </Button>
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="h-8 gap-1.5 px-3"
                            disabled={isBusy}
                            onClick={() => decideOrder(order, "rejected")}
                          >
                            {isBusy && deciding?.decision === "rejected" ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <XCircle className="size-3.5" />
                            )}
                            Reject
                          </Button>
                        </>
                      ) : null}

                      <Link
                        href={`/dashboard/vendor/orders/${order.id}`}
                        className={cn(
                          buttonVariants({ variant: "outline", size: "sm" }),
                          "h-8 px-3",
                        )}
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {pagination && pagination.totalPages > 1 ? (
            <div className="flex items-center justify-center gap-3 pt-2">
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
                {pagination.page} / {pagination.totalPages}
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
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
