"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpDown, MapPin, RefreshCw, Search, SlidersHorizontal, X } from "lucide-react";
import { MenuCard } from "@/components/menu/menu-card";
import { Button } from "@/components/ui/button";
import { publicFetch } from "@/lib/api";
import {
  MENU_CATEGORIES,
  MENU_SORTS,
  isMenuCategory,
  type MenuCategory,
  type MenuSort,
} from "@/lib/constants";
import type { MenuListResult } from "@/lib/types";
import { cn } from "@/lib/utils";

const inputClass =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30";

const sortLabels: Record<MenuSort, string> = {
  newest: "Newest first",
  price_asc: "Price: low to high",
  price_desc: "Price: high to low",
};

interface QueryState {
  search: string;
  location: string;
  category: MenuCategory | "";
  sort: MenuSort;
  page: number;
}

const initialQuery: QueryState = {
  search: "",
  location: "",
  category: "",
  sort: "newest",
  page: 1,
};

function MenuSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="overflow-hidden rounded-2xl border bg-card">
          <div className="aspect-[4/3] animate-pulse bg-muted" />
          <div className="space-y-3 p-4">
            <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
            <div className="h-3 w-full animate-pulse rounded bg-muted" />
            <div className="h-3 w-4/5 animate-pulse rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function MenuBrowser({ initialCategory }: { initialCategory?: string }) {
  const startingCategory = isMenuCategory(initialCategory) ? initialCategory : "";
  const [searchInput, setSearchInput] = useState("");
  const [locationInput, setLocationInput] = useState("");
  const [query, setQuery] = useState<QueryState>(() => ({
    ...initialQuery,
    category: startingCategory,
  }));
  const [result, setResult] = useState<{ key: string; data: MenuListResult } | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const requestKey = useMemo(
    () => JSON.stringify({ ...query, reload: reloadToken }),
    [query, reloadToken],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      const search = searchInput.trim();
      const location = locationInput.trim();
      setQuery((current) => {
        if (current.search === search && current.location === location) return current;
        return { ...current, search, location, page: 1 };
      });
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput, locationInput]);

  // Keep the shareable ?category= deep link in step with the active filter.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (query.category) url.searchParams.set("category", query.category);
    else url.searchParams.delete("category");
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }, [query.category]);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (query.search) params.set("search", query.search);
    if (query.location) params.set("location", query.location);
    if (query.category) params.set("category", query.category);
    params.set("sort", query.sort);
    params.set("page", String(query.page));
    params.set("limit", "12");

    publicFetch<MenuListResult>(`/menu?${params.toString()}`, {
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
            caught instanceof Error ? caught.message : "The menu could not be loaded.",
        });
      });

    return () => controller.abort();
  }, [query, requestKey]);

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const activeError = error?.key === requestKey ? error.message : null;
  const data = result?.key === requestKey ? result.data : null;

  const activeFilters = useMemo(
    () =>
      Boolean(query.search) ||
      Boolean(query.location) ||
      Boolean(query.category) ||
      query.sort !== "newest",
    [query],
  );

  function clearFilters() {
    setSearchInput("");
    setLocationInput("");
    setQuery(initialQuery);
  }

  const items = data?.items ?? [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <SlidersHorizontal className="size-4" />
          Find your next slice
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_auto]">
          <label className="relative block">
            <span className="sr-only">Search by item name</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search pizzas, sides, drinks…"
              className={cn(inputClass, "pl-9")}
            />
          </label>

          <label className="relative block">
            <span className="sr-only">Filter by location</span>
            <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={locationInput}
              onChange={(event) => setLocationInput(event.target.value)}
              placeholder="City or area"
              className={cn(inputClass, "pl-9")}
            />
          </label>

          <label className="block">
            <span className="sr-only">Filter by category</span>
            <select
              value={query.category}
              onChange={(event) =>
                setQuery((current) => ({
                  ...current,
                  category: event.target.value as QueryState["category"],
                  page: 1,
                }))
              }
              className={inputClass}
            >
              <option value="">All categories</option>
              {MENU_CATEGORIES.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </label>

          <label className="relative block">
            <span className="sr-only">Sort results</span>
            <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <select
              value={query.sort}
              onChange={(event) =>
                setQuery((current) => ({
                  ...current,
                  sort: event.target.value as MenuSort,
                  page: 1,
                }))
              }
              className={cn(inputClass, "pl-9")}
            >
              {MENU_SORTS.map((sort) => (
                <option key={sort} value={sort}>
                  {sortLabels[sort]}
                </option>
              ))}
            </select>
          </label>

          <Button
            type="button"
            variant="ghost"
            className="h-10 gap-1.5 px-3"
            onClick={clearFilters}
            disabled={!activeFilters && !searchInput && !locationInput}
          >
            <X className="size-4" />
            Clear
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <p aria-live="polite">
          {loading
            ? "Loading the menu…"
            : data
              ? `${pagination?.total ?? 0} item${pagination?.total === 1 ? "" : "s"} available`
              : "Menu unavailable"}
        </p>
        {pagination && pagination.totalPages > 1 ? (
          <p>
            Page {pagination.page} of {pagination.totalPages}
          </p>
        ) : null}
      </div>

      {loading ? (
        <MenuSkeleton />
      ) : activeError ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
          <h2 className="text-lg font-semibold">We couldn&apos;t load the menu</h2>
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
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card p-10 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            🍕
          </span>
          <h2 className="mt-4 text-lg font-semibold">No menu items match those filters</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Try a different category or clear the search to see everything that is
            available right now.
          </p>
          {activeFilters ? (
            <Button type="button" variant="outline" className="mt-5 h-10" onClick={clearFilters}>
              Clear filters
            </Button>
          ) : null}
        </div>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, index) => (
              <MenuCard key={item.id} item={item} index={index} />
            ))}
          </div>

          {pagination && pagination.totalPages > 1 ? (
            <div className="flex items-center justify-center gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                className="h-10"
                disabled={!pagination.hasPrevious}
                onClick={() =>
                  setQuery((current) => ({ ...current, page: Math.max(1, current.page - 1) }))
                }
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                {pagination.page} / {pagination.totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                className="h-10"
                disabled={!pagination.hasNext}
                onClick={() => setQuery((current) => ({ ...current, page: current.page + 1 }))}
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
