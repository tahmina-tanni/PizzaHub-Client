"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Clock3,
  Receipt,
  RefreshCw,
  ShieldAlert,
  Store,
  UserCheck,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch, ApiError } from "@/lib/api";
import type { AdminOverview as AdminOverviewData } from "@/lib/types";
import { cn, formatPrice } from "@/lib/utils";

function AdminOverviewSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="h-16 w-2/3 animate-pulse rounded-xl bg-muted/70" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-28 animate-pulse rounded-2xl border bg-muted/60" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
        <div className="h-64 animate-pulse rounded-2xl border bg-muted/60" />
        <div className="h-64 animate-pulse rounded-2xl border bg-muted/60" />
      </div>
    </div>
  );
}

function shortDayLabel(isoDay: string): string {
  const date = new Date(`${isoDay}T00:00:00.000Z`);
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function AdminOverview() {
  const [result, setResult] = useState<{ key: number; data: AdminOverviewData } | null>(null);
  const [error, setError] = useState<{ key: number; message: string } | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    apiFetch<AdminOverviewData>("/admin/overview", { signal: controller.signal })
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
              : "Platform statistics could not be loaded.",
        });
      });

    return () => controller.abort();
  }, [reloadToken]);

  const loading = result?.key !== reloadToken && error?.key !== reloadToken;
  const activeError = error?.key === reloadToken ? error.message : null;
  const data = result?.key === reloadToken ? result.data : null;

  if (loading) return <AdminOverviewSkeleton />;

  if (activeError || !data) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
        <h2 className="text-lg font-semibold">We couldn&apos;t load the admin overview</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {activeError ?? "Please try again in a moment."}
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

  const maxOrders = Math.max(1, ...data.ordersLast7Days.map((day) => day.count));
  const totalWeekOrders = data.ordersLast7Days.reduce((sum, day) => sum + day.count, 0);

  const statCards = [
    {
      label: "Total registered users",
      value: String(data.users.total),
      sub: `${data.users.blocked} blocked account${data.users.blocked === 1 ? "" : "s"}`,
      icon: Users,
      accent: "bg-primary/10 text-primary",
    },
    {
      label: "Total vendors",
      value: String(data.users.vendors),
      sub: "Registered pizza kitchens",
      icon: Store,
      accent: "bg-chart-2/15 text-foreground",
    },
    {
      label: "Total customers",
      value: String(data.users.customers),
      sub: `${data.users.admins} admin account${data.users.admins === 1 ? "" : "s"}`,
      icon: UserCheck,
      accent: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    },
    {
      label: "Total menu items",
      value: String(data.menuItems.total),
      sub: `${data.menuItems.active} active on public menu`,
      icon: UtensilsCrossed,
      accent: "bg-primary/10 text-primary",
    },
    {
      label: "Pending menu items",
      value: String(data.menuItems.pending),
      sub: "Awaiting admin moderation",
      icon: Clock3,
      accent: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    },
    {
      label: "Total transactions",
      value: String(data.transactions.total),
      sub: `${formatPrice(data.transactions.totalRevenue)} succeeded`,
      icon: Receipt,
      accent: "bg-chart-1/15 text-primary",
    },
  ];

  const menuBreakdown = [
    { label: "Active", count: data.menuItems.active, color: "bg-emerald-500" },
    { label: "Pending", count: data.menuItems.pending, color: "bg-amber-500" },
    { label: "Inactive", count: data.menuItems.inactive, color: "bg-muted-foreground/60" },
    { label: "Rejected", count: data.menuItems.rejected, color: "bg-destructive" },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
            Admin dashboard
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Platform overview</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Monitor users, moderate vendor menu items, and audit subscription transactions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/admin/users"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-10 gap-2 px-4",
            )}
          >
            <Users className="size-4" />
            Manage users
          </Link>
          <Link
            href="/dashboard/admin/menu"
            className={cn(buttonVariants({ size: "lg" }), "h-10 gap-2 px-4")}
          >
            <ShieldAlert className="size-4" />
            Review pending ({data.menuItems.pending})
          </Link>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border bg-card p-4 text-card-foreground shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={cn(
                  "flex size-9 items-center justify-center rounded-xl",
                  card.accent,
                )}
              >
                <card.icon className="size-4" />
              </span>
              <span className="text-2xl font-semibold tracking-tight">{card.value}</span>
            </div>
            <p className="mt-3 text-xs font-medium uppercase tracking-wide text-foreground/85">
              {card.label}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
        <section className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold tracking-tight">
                Platform orders (last 7 days)
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {totalWeekOrders} order{totalWeekOrders === 1 ? "" : "s"} placed across all
                vendors (UTC) · {data.orders.total} lifetime orders
              </p>
            </div>
            <Link
              href="/dashboard/admin/transactions"
              className="text-xs font-medium text-primary hover:underline"
            >
              View transactions
            </Link>
          </div>

          <div
            className="mt-6 grid h-48 grid-cols-7 items-end gap-2 sm:gap-3"
            role="img"
            aria-label={`Bar chart showing ${totalWeekOrders} platform orders over the last 7 days`}
          >
            {data.ordersLast7Days.map((day) => {
              const heightPct =
                day.count === 0
                  ? 6
                  : Math.max(14, Math.round((day.count / maxOrders) * 100));
              return (
                <div key={day.date} className="flex h-full flex-col items-center justify-end gap-2">
                  <span className="text-xs font-semibold tabular-nums text-foreground">
                    {day.count}
                  </span>
                  <div className="flex w-full flex-1 items-end rounded-lg bg-muted/50 p-1">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={cn(
                        "w-full rounded-md transition-all duration-300",
                        day.count > 0 ? "bg-chart-1" : "bg-border",
                      )}
                      title={`${day.date}: ${day.count} order(s)`}
                    />
                  </div>
                  <span className="text-[11px] text-muted-foreground">
                    {shortDayLabel(day.date)}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="flex flex-col justify-between gap-5 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold tracking-tight">Menu moderation status</h2>
              <Link
                href="/dashboard/admin/menu"
                className="text-xs font-medium text-primary hover:underline"
              >
                Moderate menu
              </Link>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Distribution of all submitted menu items across the platform.
            </p>

            <div className="mt-5 space-y-3">
              {menuBreakdown.map((entry) => {
                const widthPct =
                  data.menuItems.total > 0
                    ? Math.round((entry.count / data.menuItems.total) * 100)
                    : 0;
                return (
                  <div key={entry.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium">{entry.label}</span>
                      <span className="tabular-nums text-muted-foreground">{entry.count}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        style={{ width: `${widthPct}%` }}
                        className={cn("h-full rounded-full transition-all", entry.color)}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border bg-muted/40 p-3.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-foreground">Transaction summary</span>
              <Link
                href="/dashboard/admin/transactions"
                className="font-medium text-primary hover:underline"
              >
                Inspect
              </Link>
            </div>
            <p className="mt-1 text-muted-foreground">
              {data.transactions.succeeded} succeeded · {data.transactions.pending} pending ·{" "}
              {data.transactions.failed} failed
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
