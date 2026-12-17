"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpDown,
  Loader2,
  MapPin,
  Pencil,
  PlusCircle,
  Power,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { MenuStatusBadge } from "@/components/vendor/menu-status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch, ApiError } from "@/lib/api";
import {
  MENU_SORTS,
  getMenuCategoryLabel,
  type MenuSort,
  type MenuStatus,
} from "@/lib/constants";
import type { VendorMenuCounts, VendorMenuItem, VendorMenuListResult } from "@/lib/types";
import { cn, formatDate, formatPrice } from "@/lib/utils";

const inputClass =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30";

type StatusFilter = "all" | MenuStatus;

const statusTabs: Array<{ value: StatusFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "approved", label: "Active" },
  { value: "pending", label: "Pending" },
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

export function VendorMenuManager() {
  const [status, setStatus] = useState<StatusFilter>("all");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sort, setSort] = useState<MenuSort>("newest");
  const [page, setPage] = useState(1);
  const [reloadToken, setReloadToken] = useState(0);

  const [result, setResult] = useState<{ key: string; data: VendorMenuListResult } | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [confirmDeleteItem, setConfirmDeleteItem] = useState<VendorMenuItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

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
        sort,
        page,
        reload: reloadToken,
      }),
    [status, debouncedSearch, sort, page, reloadToken],
  );

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      status,
      sort,
      page: String(page),
      limit: "10",
    });
    if (debouncedSearch) params.set("search", debouncedSearch);

    apiFetch<VendorMenuListResult>(`/vendor/menu?${params.toString()}`, {
      signal: controller.signal,
    })
      .then((data) => {
        // A delete or pause can empty the last page. Step back to the new last
        // page, or to page 1 when the result set is now completely empty.
        if (data.items.length === 0 && page > 1) {
          const { totalPages } = data.pagination;
          setPage(totalPages > 0 ? Math.min(page - 1, totalPages) : 1);
          return;
        }
        setResult({ key: requestKey, data });
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") return;
        setError({
          key: requestKey,
          message:
            caught instanceof ApiError
              ? caught.message
              : "Your menu items could not be loaded.",
        });
      });

    return () => controller.abort();
  }, [status, debouncedSearch, sort, page, requestKey]);

  async function toggleAvailability(item: VendorMenuItem) {
    setTogglingId(item.id);
    try {
      const nextAvailability = !item.isAvailable;
      await apiFetch(`/vendor/menu/${encodeURIComponent(item.id)}/availability`, {
        method: "PATCH",
        body: JSON.stringify({ isAvailable: nextAvailability }),
      });
      toast.success(nextAvailability ? "Item activated on the public menu." : "Item paused.");
      setReloadToken((value) => value + 1);
    } catch (caught) {
      toast.error(
        caught instanceof ApiError
          ? caught.message
          : "Could not update item availability.",
      );
    } finally {
      setTogglingId(null);
    }
  }

  async function confirmDelete() {
    if (!confirmDeleteItem) return;
    setDeletingId(confirmDeleteItem.id);
    try {
      await apiFetch(`/vendor/menu/${encodeURIComponent(confirmDeleteItem.id)}`, {
        method: "DELETE",
      });
      toast.success(`Deleted "${confirmDeleteItem.name}".`);
      setConfirmDeleteItem(null);
      setReloadToken((value) => value + 1);
    } catch (caught) {
      toast.error(
        caught instanceof ApiError ? caught.message : "Could not delete this menu item.",
      );
      setConfirmDeleteItem(null);
    } finally {
      setDeletingId(null);
    }
  }

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const activeError = error?.key === requestKey ? error.message : null;
  const data = result?.key === requestKey ? result.data : null;
  const counts = data?.counts ?? emptyCounts;
  const items = data?.items ?? [];
  const pagination = data?.pagination;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
            Vendor menu
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">My menu items</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Track admin approval, toggle availability within your plan limit, edit details,
            or remove items without order history.
          </p>
        </div>

        <Link
          href="/dashboard/vendor/menu/new"
          className={cn(buttonVariants({ size: "lg" }), "h-10 shrink-0 gap-2 px-4")}
        >
          <PlusCircle className="size-4" />
          Add menu item
        </Link>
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

        <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
          <label className="relative block">
            <span className="sr-only">Search menu items</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search your menu items by name…"
              className={cn(inputClass, "pl-9")}
            />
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
          <h2 className="text-lg font-semibold">We couldn&apos;t load your menu items</h2>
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
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-xl">
            🍕
          </span>
          <h2 className="mt-4 text-lg font-semibold">No menu items found</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {status === "all" && !debouncedSearch
              ? "Add your first pizza, side, or beverage to submit it for admin approval."
              : "Try switching status tabs or clearing your search query."}
          </p>
          <Link
            href="/dashboard/vendor/menu/new"
            className={cn(buttonVariants({ size: "lg" }), "mt-5 h-10 gap-2 px-4")}
          >
            <PlusCircle className="size-4" />
            Add menu item
          </Link>
        </div>
      ) : (
        <>
          <ul className="space-y-3">
            {items.map((item) => {
              const canToggle = item.approvalStatus === "approved";
              const isToggling = togglingId === item.id;
              return (
                <li
                  key={item.id}
                  className="rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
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
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
                        {item.description}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="font-semibold text-primary">
                          {formatPrice(item.price)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3.5" />
                          {item.location ?? "Location not set"}
                        </span>
                        <span>Added {formatDate(item.createdAt)}</span>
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

                    <div className="flex flex-wrap items-center gap-2 border-t pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {canToggle ? (
                          <Button
                            type="button"
                            variant={item.isAvailable ? "outline" : "default"}
                            size="sm"
                            className="h-8 gap-1.5 px-2.5"
                            disabled={isToggling}
                            onClick={() => toggleAvailability(item)}
                          >
                            {isToggling ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <Power className="size-3.5" />
                            )}
                            {item.isAvailable ? "Pause" : "Activate"}
                          </Button>
                        ) : null}

                        <Link
                          href={`/dashboard/vendor/menu/${item.id}/edit`}
                          className={cn(
                            buttonVariants({ variant: "outline", size: "sm" }),
                            "h-8 gap-1.5 px-2.5",
                          )}
                        >
                          <Pencil className="size-3.5" />
                          Edit
                        </Link>

                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="h-8 gap-1.5 px-2.5"
                          onClick={() => setConfirmDeleteItem(item)}
                        >
                          <Trash2 className="size-3.5" />
                          Delete
                        </Button>
                      </div>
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

      {confirmDeleteItem ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
        >
          <div className="w-full max-w-md rounded-2xl border bg-card p-6 text-card-foreground shadow-xl">
            <h2 id="delete-dialog-title" className="text-lg font-semibold">
              Delete menu item?
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Are you sure you want to permanently delete{" "}
              <strong className="text-foreground">{confirmDeleteItem.name}</strong>? Items
              with existing customer orders cannot be deleted and should be paused instead.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={deletingId !== null}
                onClick={() => setConfirmDeleteItem(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={deletingId !== null}
                onClick={confirmDelete}
                className="gap-1.5"
              >
                {deletingId === confirmDeleteItem.id ? (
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
