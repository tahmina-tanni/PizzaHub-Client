"use client";

import { useEffect, useMemo, useState } from "react";
import { Lock, Receipt, RefreshCw, Search, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch, ApiError } from "@/lib/api";
import type { AdminTransactionListResult, TransactionStatus } from "@/lib/types";
import { cn, formatDateTime, formatPrice } from "@/lib/utils";

const inputClass =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30";

type StatusFilter = "all" | TransactionStatus;

const statusTabs: Array<{ value: StatusFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "succeeded", label: "Succeeded" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

const badgeStyles: Record<TransactionStatus, string> = {
  succeeded:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  pending: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  failed: "border-destructive/30 bg-destructive/10 text-destructive",
  refunded: "border-border bg-muted text-muted-foreground",
};

export function AdminTransactionsView() {
  const [status, setStatus] = useState<StatusFilter>("all");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reloadToken, setReloadToken] = useState(0);

  const [result, setResult] = useState<{
    key: string;
    data: AdminTransactionListResult;
  } | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      const next = searchInput.trim();
      setDebouncedSearch((current) => {
        if (current !== next) setPage(1);
        return next;
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const requestKey = useMemo(
    () =>
      JSON.stringify({
        status,
        search: debouncedSearch,
        page,
        reload: reloadToken,
      }),
    [status, debouncedSearch, page, reloadToken],
  );

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      status,
      page: String(page),
      limit: "12",
    });
    if (debouncedSearch) params.set("search", debouncedSearch);

    apiFetch<AdminTransactionListResult>(`/admin/transactions?${params.toString()}`, {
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
            caught instanceof ApiError ? caught.message : "Could not load transactions.",
        });
      });

    return () => controller.abort();
  }, [status, debouncedSearch, page, requestKey]);

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const activeError = error?.key === requestKey ? error.message : null;
  const data = result?.key === requestKey ? result.data : null;
  const transactions = data?.transactions ?? [];
  const counts = data?.counts ?? {
    all: 0,
    pending: 0,
    succeeded: 0,
    failed: 0,
    refunded: 0,
  };
  const pagination = data?.pagination;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
            Admin ledger
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Transactions</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Audit vendor subscription payment records across the platform.
          </p>
        </div>

        <div className="rounded-2xl border bg-card px-4 py-3 text-right shadow-sm">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            Succeeded revenue
          </p>
          <p className="mt-0.5 text-xl font-semibold text-primary">
            {formatPrice(data?.totalRevenue ?? 0)}
          </p>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border bg-muted/40 p-4 text-sm text-muted-foreground">
        <Lock className="mt-0.5 size-4 shrink-0 text-primary" />
        <p>
          <strong className="text-foreground">Read-only ledger:</strong> Payment statuses are
          immutable and cannot be edited or manually overridden by administrators.
        </p>
      </div>

      <div className="space-y-4 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap gap-2">
          {statusTabs.map((tab) => {
            const active = status === tab.value;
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
                  {counts[tab.value]}
                </span>
              </button>
            );
          })}
        </div>

        <label className="relative block">
          <span className="sr-only">Search transactions</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by vendor name, email, or Stripe session ID…"
            className={cn(inputClass, "pl-9")}
          />
        </label>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-24 animate-pulse rounded-2xl border bg-muted/60" />
          ))}
        </div>
      ) : activeError ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
          <h2 className="text-lg font-semibold">We couldn&apos;t load transactions</h2>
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
      ) : transactions.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card p-10 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Receipt className="size-5" />
          </span>
          <h2 className="mt-4 text-lg font-semibold">No transactions recorded yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Vendor Premium subscription payments will appear here automatically once Stripe
            Checkout webhooks are processed in Phase 7.
          </p>
        </div>
      ) : (
        <>
          <ul className="space-y-3">
            {transactions.map((tx) => (
              <li
                key={tx.id}
                className="flex flex-col gap-3 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-base font-semibold">
                      <Store className="size-4 text-primary" />
                      {tx.vendor?.name ?? "Vendor unavailable"}
                    </span>
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize",
                        badgeStyles[tx.status],
                      )}
                    >
                      {tx.status}
                    </span>
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs capitalize text-muted-foreground">
                      {tx.plan} plan
                    </span>
                  </div>

                  {tx.vendor?.email ? (
                    <p className="text-xs text-muted-foreground">{tx.vendor.email}</p>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span>Created {formatDateTime(tx.createdAt)}</span>
                    {tx.paidAt ? <span>Paid {formatDateTime(tx.paidAt)}</span> : null}
                    {tx.stripeSessionId ? (
                      <span className="font-mono text-[11px]">
                        Session: {tx.stripeSessionId}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-lg font-semibold text-primary">
                    {tx.amount} {tx.currency}
                  </p>
                  <p className="text-xs capitalize text-muted-foreground">{tx.type}</p>
                </div>
              </li>
            ))}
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
