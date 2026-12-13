"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  Loader2,
  MapPin,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  Search,
  Store,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { MenuStatusBadge } from "@/components/vendor/menu-status-badge";
import { Button } from "@/components/ui/button";
import { apiFetch, ApiError } from "@/lib/api";
import {
  MENU_CATEGORIES,
  MENU_SORTS,
  getMenuCategoryLabel,
  type MenuCategory,
  type MenuSort,
  type MenuStatus,
} from "@/lib/constants";
import type { AdminMenuItemView, AdminMenuListResult, VendorMenuCounts } from "@/lib/types";
import { cn, formatDate, formatPrice } from "@/lib/utils";

const inputClass =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30";

type StatusFilter = "all" | MenuStatus;

const statusTabs: Array<{ value: StatusFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "rejected", label: "Rejected" },
];

const sortLabels: Record<MenuSort, string> = {
  newest: "Newest first",
  price_asc: "Price: low to high",
  price_desc: "Price: high to low",
};

const emptyCounts: VendorMenuCounts = {
  all: 0,
  pending: 0,
  approved: 0,
  inactive: 0,
  rejected: 0,
};

export function AdminMenuManager() {
  const [status, setStatus] = useState<StatusFilter>("all");
  const [category, setCategory] = useState<MenuCategory | "">("");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sort, setSort] = useState<MenuSort>("newest");
  const [page, setPage] = useState(1);
  const [reloadToken, setReloadToken] = useState(0);

  const [result, setResult] = useState<{ key: string; data: AdminMenuListResult } | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [rejectModal, setRejectModal] = useState<{
    item: AdminMenuItemView;
    mode: "pending_reject" | "status_reject";
  } | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminMenuItemView | null>(null);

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
        category,
        search: debouncedSearch,
        sort,
        page,
        reload: reloadToken,
      }),
    [status, category, debouncedSearch, sort, page, reloadToken],
  );

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      status,
      sort,
      page: String(page),
      limit: "12",
    });
    if (category) params.set("category", category);
    if (debouncedSearch) params.set("search", debouncedSearch);

    apiFetch<AdminMenuListResult>(`/admin/menu?${params.toString()}`, {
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
            caught instanceof ApiError ? caught.message : "Could not load menu items.",
        });
      });

    return () => controller.abort();
  }, [status, category, debouncedSearch, sort, page, requestKey]);

  async function approveItem(item: AdminMenuItemView) {
    setBusyId(item.id);
    try {
      const response = await apiFetch<{ item: AdminMenuItemView }>(
        `/admin/menu/${encodeURIComponent(item.id)}/approve`,
        { method: "PATCH" },
      );
      toast.success(
        response.item.status === "inactive"
          ? `"${item.name}" approved as Inactive (vendor reached Free limit).`
          : `"${item.name}" approved and active.`,
      );
      setReloadToken((value) => value + 1);
    } catch (caught) {
      toast.error(
        caught instanceof ApiError ? caught.message : "Could not approve this item.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function changePublishedStatus(
    item: AdminMenuItemView,
    nextStatus: "approved" | "inactive",
  ) {
    setBusyId(item.id);
    try {
      await apiFetch(`/admin/menu/${encodeURIComponent(item.id)}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      toast.success(
        nextStatus === "approved"
          ? `"${item.name}" set to Active.`
          : `"${item.name}" set to Inactive.`,
      );
      setReloadToken((value) => value + 1);
    } catch (caught) {
      toast.error(
        caught instanceof ApiError ? caught.message : "Could not update item status.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function submitReject() {
    if (!rejectModal) return;
    const trimmed = rejectReason.trim();
    if (trimmed.length < 3) {
      toast.error("Provide a rejection reason of at least 3 characters.");
      return;
    }

    setBusyId(rejectModal.item.id);
    try {
      if (rejectModal.mode === "pending_reject") {
        await apiFetch(`/admin/menu/${encodeURIComponent(rejectModal.item.id)}/reject`, {
          method: "PATCH",
          body: JSON.stringify({ reason: trimmed }),
        });
      } else {
        await apiFetch(`/admin/menu/${encodeURIComponent(rejectModal.item.id)}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status: "rejected", reason: trimmed }),
        });
      }
      toast.success(`"${rejectModal.item.name}" rejected.`);
      setRejectModal(null);
      setRejectReason("");
      setReloadToken((value) => value + 1);
    } catch (caught) {
      toast.error(
        caught instanceof ApiError ? caught.message : "Could not reject this item.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      await apiFetch(`/admin/menu/${encodeURIComponent(deleteTarget.id)}`, {
        method: "DELETE",
      });
      toast.success(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      setReloadToken((value) => value + 1);
    } catch (caught) {
      toast.error(
        caught instanceof ApiError ? caught.message : "Could not delete this menu item.",
      );
      setDeleteTarget(null);
    } finally {
      setBusyId(null);
    }
  }

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const activeError = error?.key === requestKey ? error.message : null;
  const data = result?.key === requestKey ? result.data : null;
  const counts = data?.counts ?? emptyCounts;
  const items = data?.items ?? [];
  const pagination = data?.pagination;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
          Admin moderation
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Manage menu items</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Review pending submissions, adjust published item visibility, and remove
          inappropriate items without violating order history.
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

        <div className="grid gap-3 md:grid-cols-[1.3fr_1fr_1fr]">
          <label className="relative block">
            <span className="sr-only">Search menu items</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search items by name…"
              className={cn(inputClass, "pl-9")}
            />
          </label>

          <label className="block">
            <span className="sr-only">Filter by category</span>
            <select
              value={category}
              onChange={(event) => {
                setCategory(event.target.value as MenuCategory | "");
                setPage(1);
              }}
              className={inputClass}
            >
              <option value="">All categories</option>
              {MENU_CATEGORIES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="relative block">
            <span className="sr-only">Sort menu items</span>
            <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value as MenuSort);
                setPage(1);
              }}
              className={cn(inputClass, "pl-9")}
            >
              {MENU_SORTS.map((option) => (
                <option key={option} value={option}>
                  {sortLabels[option]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-32 animate-pulse rounded-2xl border bg-muted/60" />
          ))}
        </div>
      ) : activeError ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
          <h2 className="text-lg font-semibold">We couldn&apos;t load menu items</h2>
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
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card p-10 text-center">
          <h2 className="text-lg font-semibold">No menu items match this filter</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Switch status tabs or clear your search to inspect other submissions.
          </p>
        </div>
      ) : (
        <>
          <ul className="space-y-3">
            {items.map((item) => {
              const isBusy = busyId === item.id;
              return (
                <li
                  key={item.id}
                  className="rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-5"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                    <div className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl border bg-muted sm:size-24 sm:aspect-auto">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-semibold tracking-tight">{item.name}</h2>
                        <MenuStatusBadge status={item.status} />
                        <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
                          {getMenuCategoryLabel(item.category)}
                        </span>
                        <span className="text-sm font-semibold text-primary">
                          {formatPrice(item.price)}
                        </span>
                      </div>

                      <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
                        {item.description}
                      </p>

                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Store className="size-3.5" />
                          {item.vendor?.name ?? "Unknown vendor"}
                          {item.vendor ? ` (${item.vendor.subscriptionPlan})` : ""}
                          {item.vendor?.isBlocked ? " · Blocked" : ""}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3.5" />
                          {item.location ?? "Location not set"}
                        </span>
                        <span>Submitted {formatDate(item.createdAt)}</span>
                      </div>

                      {item.status === "rejected" && item.rejectionReason ? (
                        <div className="mt-3 flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                          <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                          <span>
                            <strong>Rejection reason:</strong> {item.rejectionReason}
                          </span>
                        </div>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-3 lg:border-t-0 lg:pt-0">
                      {item.status === "pending" ? (
                        <>
                          <Button
                            type="button"
                            size="sm"
                            className="h-8 gap-1.5 bg-emerald-600 px-3 text-white hover:bg-emerald-700"
                            disabled={isBusy}
                            onClick={() => approveItem(item)}
                          >
                            {isBusy ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="size-3.5" />
                            )}
                            Approve
                          </Button>
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="h-8 gap-1.5 px-3"
                            disabled={isBusy}
                            onClick={() => {
                              setRejectReason("");
                              setRejectModal({ item, mode: "pending_reject" });
                            }}
                          >
                            <XCircle className="size-3.5" />
                            Reject
                          </Button>
                        </>
                      ) : (
                        <>
                          {item.status !== "approved" ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-8 gap-1.5 px-3"
                              disabled={isBusy}
                              onClick={() => changePublishedStatus(item, "approved")}
                            >
                              <PlayCircle className="size-3.5" />
                              Set Active
                            </Button>
                          ) : (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-8 gap-1.5 px-3"
                              disabled={isBusy}
                              onClick={() => changePublishedStatus(item, "inactive")}
                            >
                              <PauseCircle className="size-3.5" />
                              Set Inactive
                            </Button>
                          )}

                          {item.status !== "rejected" ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-8 gap-1.5 px-3 text-destructive hover:text-destructive"
                              disabled={isBusy}
                              onClick={() => {
                                setRejectReason("");
                                setRejectModal({ item, mode: "status_reject" });
                              }}
                            >
                              <XCircle className="size-3.5" />
                              Reject
                            </Button>
                          ) : null}
                        </>
                      )}

                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="h-8 gap-1.5 px-2.5"
                        disabled={isBusy}
                        onClick={() => setDeleteTarget(item)}
                      >
                        <Trash2 className="size-3.5" />
                        Delete
                      </Button>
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

      {rejectModal ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reject-item-title"
        >
          <div className="w-full max-w-md rounded-2xl border bg-card p-6 text-card-foreground shadow-xl">
            <h2 id="reject-item-title" className="text-lg font-semibold">
              Reject menu item
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Provide a clear reason for rejecting{" "}
              <strong className="text-foreground">{rejectModal.item.name}</strong>. The vendor
              will see this feedback in their menu list.
            </p>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(event) => setRejectReason(event.target.value)}
              placeholder="e.g. Image is blurry or description violates guidelines…"
              className="mt-4 w-full rounded-lg border border-input bg-background p-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
              maxLength={500}
            />
            <div className="mt-5 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={busyId !== null}
                onClick={() => setRejectModal(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={busyId !== null}
                onClick={submitReject}
                className="gap-1.5"
              >
                {busyId === rejectModal.item.id ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : null}
                Confirm reject
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {deleteTarget ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-delete-title"
        >
          <div className="w-full max-w-md rounded-2xl border bg-card p-6 text-card-foreground shadow-xl">
            <h2 id="admin-delete-title" className="text-lg font-semibold">
              Delete menu item?
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Permanently delete{" "}
              <strong className="text-foreground">{deleteTarget.name}</strong>? Items with
              order history cannot be deleted and must be marked inactive or rejected instead.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={busyId !== null}
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={busyId !== null}
                onClick={confirmDelete}
                className="gap-1.5"
              >
                {busyId === deleteTarget.id ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Trash2 className="size-4" />
                )}
                Confirm delete
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
