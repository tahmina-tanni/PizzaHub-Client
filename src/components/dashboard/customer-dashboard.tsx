"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Clock3,
  Loader2,
  RefreshCw,
  ShoppingBag,
  UserRound,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch, ApiError } from "@/lib/api";
import { authClient, isSigningOut } from "@/lib/auth-client";
import type { OrderListResult, OrderStats, OrderView } from "@/lib/types";
import { cn, formatDate, formatDateTime, formatPrice } from "@/lib/utils";

const emptyStats: OrderStats = {
  total: 0,
  pending: 0,
  accepted: 0,
  rejected: 0,
  cancelled: 0,
};

const statCards = [
  {
    key: "total" as const,
    label: "Total orders",
    icon: ClipboardList,
    accent: "bg-primary/10 text-primary",
  },
  {
    key: "pending" as const,
    label: "Pending",
    icon: Clock3,
    accent: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  {
    key: "accepted" as const,
    label: "Accepted",
    icon: CheckCircle2,
    accent: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  {
    key: "rejected" as const,
    label: "Rejected",
    icon: XCircle,
    accent: "bg-destructive/10 text-destructive",
  },
];

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-24 animate-pulse rounded-2xl border bg-muted/60" />
        ))}
      </div>
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-28 animate-pulse rounded-2xl border bg-muted/60" />
        ))}
      </div>
    </div>
  );
}

function OrderRow({
  order,
  cancelling,
  onCancel,
}: {
  order: OrderView;
  cancelling: boolean;
  onCancel: (orderId: string) => void;
}) {
  return (
    <li className="flex flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:flex-row sm:items-center sm:p-5">
      <div className="flex min-w-0 flex-1 items-center gap-4">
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
            <div className="flex h-full w-full items-center justify-center text-xl">🍕</div>
          )}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-semibold sm:text-base">
              {order.item?.name ?? "Menu item unavailable"}
            </h3>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="mt-1 truncate text-xs text-muted-foreground sm:text-sm">
            {order.vendor?.name ?? "Vendor unavailable"}
            {order.vendor?.location ? ` · ${order.vendor.location}` : ""}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Delivery {formatDate(order.deliveryDate)} · Placed {formatDateTime(order.createdAt)}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
        <p className="text-sm font-semibold">
          {order.item ? formatPrice(order.item.price) : "—"}
        </p>
        <div className="flex items-center gap-2">
          {order.status === "pending" ? (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              className="h-8 gap-1.5 px-2.5"
              disabled={cancelling}
              onClick={() => onCancel(order.id)}
            >
              {cancelling ? <Loader2 className="size-3.5 animate-spin" /> : null}
              Cancel
            </Button>
          ) : null}
          <Link
            href={`/dashboard/orders/${order.id}`}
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
}

export function CustomerDashboard() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [result, setResult] = useState<{ key: string; data: OrderListResult } | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(null);
  const [page, setPage] = useState(1);
  const [reloadToken, setReloadToken] = useState(0);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const requestKey = `${page}:${reloadToken}`;

  useEffect(() => {
    if (!isPending && !session && !isSigningOut()) {
      router.replace("/login?returnTo=%2Fdashboard");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (!session) return;
    const controller = new AbortController();

    apiFetch<OrderListResult>(`/orders?page=${page}&limit=10`, {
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
              : "Your orders could not be loaded.",
        });
      });

    return () => controller.abort();
  }, [session, page, requestKey]);

  async function cancelOrder(orderId: string) {
    if (!window.confirm("Cancel this pending order?")) return;

    setCancellingId(orderId);
    try {
      await apiFetch(`/orders/${orderId}/cancel`, { method: "PATCH" });
      toast.success("Order cancelled.");
      setReloadToken((value) => value + 1);
    } catch (caught) {
      toast.error(
        caught instanceof ApiError ? caught.message : "The order could not be cancelled.",
      );
    } finally {
      setCancellingId(null);
    }
  }

  if (isPending || !session) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
        <DashboardSkeleton />
      </div>
    );
  }

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const activeError = error?.key === requestKey ? error.message : null;
  const data = result?.key === requestKey ? result.data : null;
  const stats = data?.stats ?? emptyStats;
  const orders = data?.orders ?? [];
  const pagination = data?.pagination;

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
            Customer dashboard
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            Hello, {session.user.name}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Track your pizza orders, follow their status, and cancel anything that is still
            pending.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link
            href="/dashboard/profile"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-10 gap-2 px-4",
            )}
          >
            <UserRound className="size-4" />
            Profile settings
          </Link>
          <Link
            href="/menu"
            className={cn(buttonVariants({ size: "lg" }), "h-10 gap-2 px-4")}
          >
            <ShoppingBag className="size-4" />
            Order more
          </Link>
        </div>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <div
            key={card.key}
            className="rounded-2xl border bg-card p-4 text-card-foreground shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className={cn("flex size-9 items-center justify-center rounded-xl", card.accent)}>
                <card.icon className="size-4" />
              </span>
              <span className="text-2xl font-semibold">{stats[card.key]}</span>
            </div>
            <p className="mt-3 text-xs uppercase tracking-wide text-muted-foreground">
              {card.label}
            </p>
          </div>
        ))}
      </div>

      <section className="mt-8">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold tracking-tight">Order history</h2>
          <div className="flex items-center gap-3">
            {stats.cancelled > 0 ? (
              <p className="text-xs text-muted-foreground">
                {stats.cancelled} cancelled order{stats.cancelled === 1 ? "" : "s"}
              </p>
            ) : null}
            <Link
              href="/dashboard/orders"
              className="text-sm font-medium text-primary transition-colors hover:text-primary/80"
            >
              View all orders
            </Link>
          </div>
        </div>

        <div className="mt-4">
          {loading ? (
            <DashboardSkeleton />
          ) : activeError ? (
            <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
              <h3 className="text-lg font-semibold">We couldn&apos;t load your orders</h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{activeError}</p>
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
                🍕
              </span>
              <h3 className="mt-4 text-lg font-semibold">No orders yet</h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                Your order history will appear here once you place your first PizzaHub
                order.
              </p>
              <Link
                href="/menu"
                className={cn(buttonVariants({ size: "lg" }), "mt-5 h-10 px-4")}
              >
                Browse the menu
              </Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {orders.map((order) => (
                <OrderRow
                  key={order.id}
                  order={order}
                  cancelling={cancellingId === order.id}
                  onCancel={cancelOrder}
                />
              ))}
            </ul>
          )}
        </div>

        {pagination && pagination.totalPages > 1 ? (
          <div className="mt-5 flex items-center justify-center gap-3">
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
      </section>
    </div>
  );
}
