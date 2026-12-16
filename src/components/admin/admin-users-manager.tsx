"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Ban,
  CheckCircle2,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  ShieldAlert,
  Store,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiFetch, ApiError } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { AdminUserListResult, AdminUserView } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

const inputClass =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30";

type RoleFilter = "all" | "customer" | "vendor" | "admin";
type StatusFilter = "all" | "active" | "blocked";

const roleTabs: Array<{ value: RoleFilter; label: string }> = [
  { value: "all", label: "All roles" },
  { value: "customer", label: "Customers" },
  { value: "vendor", label: "Vendors" },
  { value: "admin", label: "Admins" },
];

export function AdminUsersManager() {
  const { data: session } = authClient.useSession();
  const currentAdminId = session?.user?.id;

  const [role, setRole] = useState<RoleFilter>("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reloadToken, setReloadToken] = useState(0);

  const [result, setResult] = useState<{ key: string; data: AdminUserListResult } | null>(
    null,
  );
  const [error, setError] = useState<{ key: string; message: string } | null>(null);
  const [confirmUser, setConfirmUser] = useState<AdminUserView | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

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
        role,
        status,
        search: debouncedSearch,
        page,
        reload: reloadToken,
      }),
    [role, status, debouncedSearch, page, reloadToken],
  );

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      role,
      status,
      page: String(page),
      limit: "12",
    });
    if (debouncedSearch) params.set("search", debouncedSearch);

    apiFetch<AdminUserListResult>(`/admin/users?${params.toString()}`, {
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
            caught instanceof ApiError ? caught.message : "Could not load user accounts.",
        });
      });

    return () => controller.abort();
  }, [role, status, debouncedSearch, page, requestKey]);

  async function toggleBlockUser() {
    if (!confirmUser) return;
    const nextBlocked = !confirmUser.isBlocked;
    setUpdatingId(confirmUser.id);
    try {
      await apiFetch(`/admin/users/${encodeURIComponent(confirmUser.id)}/block`, {
        method: "PATCH",
        body: JSON.stringify({ isBlocked: nextBlocked }),
      });
      toast.success(
        nextBlocked
          ? `${confirmUser.name} has been blocked.`
          : `${confirmUser.name} has been unblocked.`,
      );
      setConfirmUser(null);
      setReloadToken((value) => value + 1);
    } catch (caught) {
      toast.error(
        caught instanceof ApiError ? caught.message : "Could not update user status.",
      );
      setConfirmUser(null);
    } finally {
      setUpdatingId(null);
    }
  }

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const activeError = error?.key === requestKey ? error.message : null;
  const data = result?.key === requestKey ? result.data : null;
  const users = data?.users ?? [];
  const counts = data?.counts ?? { all: 0, customer: 0, vendor: 0, admin: 0, blocked: 0 };
  const pagination = data?.pagination;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
          Admin moderation
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Manage users</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Inspect registered customers, vendors, and admins. Blocked users immediately lose
          access to protected routes and public vendor listings.
        </p>
      </div>

      <div className="space-y-4 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {roleTabs.map((tab) => {
              const active = role === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => {
                    setRole(tab.value);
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

          <span className="rounded-full border border-destructive/30 bg-destructive/5 px-3 py-1 text-xs font-medium text-destructive">
            {counts.blocked} blocked
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
          <label className="relative block">
            <span className="sr-only">Search users by name or email</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by name, email, or business name…"
              className={cn(inputClass, "pl-9")}
            />
          </label>

          <label className="block">
            <span className="sr-only">Filter by account status</span>
            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as StatusFilter);
                setPage(1);
              }}
              className={inputClass}
            >
              <option value="all">All statuses</option>
              <option value="active">Active only</option>
              <option value="blocked">Blocked only</option>
            </select>
          </label>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-24 animate-pulse rounded-2xl border bg-muted/60" />
          ))}
        </div>
      ) : activeError ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
          <h2 className="text-lg font-semibold">We couldn&apos;t load users</h2>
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
      ) : users.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card p-10 text-center">
          <h2 className="text-lg font-semibold">No matching users</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Adjust the role, status, or search filters to view other accounts.
          </p>
        </div>
      ) : (
        <>
          <ul className="space-y-3">
            {users.map((user) => {
              const isSelf = user.id === currentAdminId;
              // Admins cannot block other admins (the server enforces this too);
              // an admin who is already blocked can still be unblocked.
              const isProtectedAdmin = !isSelf && user.role === "admin" && !user.isBlocked;
              return (
                <li
                  key={user.id}
                  className="flex flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold">{user.name}</h2>
                      <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium capitalize text-primary">
                        {user.role}
                      </span>
                      {user.isBlocked ? (
                        <span className="rounded-full border border-destructive/30 bg-destructive/10 px-2.5 py-0.5 text-xs font-medium text-destructive">
                          Blocked
                        </span>
                      ) : (
                        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                          Active
                        </span>
                      )}
                      {isSelf ? (
                        <span className="rounded-full border px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                          You
                        </span>
                      ) : null}
                    </div>

                    <p className="text-xs text-muted-foreground sm:text-sm">{user.email}</p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      {user.businessName ? (
                        <span className="inline-flex items-center gap-1">
                          <Store className="size-3.5" />
                          {user.businessName} ({user.subscriptionPlan})
                        </span>
                      ) : null}
                      {user.location ? (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3.5" />
                          {user.location}
                        </span>
                      ) : null}
                      {user.createdAt ? <span>Joined {formatDate(user.createdAt)}</span> : null}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 border-t pt-3 sm:border-t-0 sm:pt-0">
                    {isSelf ? (
                      <span className="inline-flex items-center gap-1.5 rounded-lg border bg-muted/50 px-3 py-1.5 text-xs text-muted-foreground">
                        <ShieldAlert className="size-3.5" />
                        Self-protected
                      </span>
                    ) : isProtectedAdmin ? (
                      <span className="inline-flex items-center gap-1.5 rounded-lg border bg-muted/50 px-3 py-1.5 text-xs text-muted-foreground">
                        <ShieldAlert className="size-3.5" />
                        Admin-protected
                      </span>
                    ) : (
                      <Button
                        type="button"
                        variant={user.isBlocked ? "outline" : "destructive"}
                        size="sm"
                        className="h-8 gap-1.5 px-3"
                        disabled={updatingId === user.id}
                        onClick={() => setConfirmUser(user)}
                      >
                        {user.isBlocked ? (
                          <>
                            <CheckCircle2 className="size-3.5" />
                            Unblock
                          </>
                        ) : (
                          <>
                            <Ban className="size-3.5" />
                            Block
                          </>
                        )}
                      </Button>
                    )}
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

      {confirmUser ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="block-user-title"
        >
          <div className="w-full max-w-md rounded-2xl border bg-card p-6 text-card-foreground shadow-xl">
            <h2 id="block-user-title" className="text-lg font-semibold">
              {confirmUser.isBlocked ? "Unblock user account?" : "Block user account?"}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {confirmUser.isBlocked
                ? `Restore platform access for ${confirmUser.name} (${confirmUser.email})?`
                : `Blocking ${confirmUser.name} (${confirmUser.email}) will immediately deny access to all protected APIs and hide any vendor menu items.`}
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={updatingId !== null}
                onClick={() => setConfirmUser(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant={confirmUser.isBlocked ? "default" : "destructive"}
                disabled={updatingId !== null}
                onClick={toggleBlockUser}
                className="gap-1.5"
              >
                {updatingId === confirmUser.id ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : null}
                {confirmUser.isBlocked ? "Confirm unblock" : "Confirm block"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
