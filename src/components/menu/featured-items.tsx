"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { MenuCard } from "@/components/menu/menu-card";
import { Button } from "@/components/ui/button";
import { publicFetch } from "@/lib/api";
import type { MenuListResult } from "@/lib/types";

const FEATURED_LIMIT = 6;

function FeaturedSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: FEATURED_LIMIT }).map((_, index) => (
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

export function FeaturedItems() {
  const [items, setItems] = useState<MenuListResult["items"] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    publicFetch<MenuListResult>(`/menu?sort=newest&page=1&limit=${FEATURED_LIMIT}`, {
      signal: controller.signal,
    })
      .then((data) => {
        setItems(data.items.slice(0, FEATURED_LIMIT));
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") return;
        setError(
          caught instanceof Error
            ? caught.message
            : "The featured items could not be loaded.",
        );
      });

    return () => controller.abort();
  }, [reloadToken]);

  function retry() {
    setItems(null);
    setError(null);
    setReloadToken((value) => value + 1);
  }

  if (!items && !error) return <FeaturedSkeleton />;

  if (error) {
    return (
      <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
        <h3 className="text-lg font-semibold">We couldn&apos;t load featured items</h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{error}</p>
        <Button
          type="button"
          variant="outline"
          className="mt-5 h-10 gap-2"
          onClick={retry}
        >
          <RefreshCw className="size-4" />
          Try again
        </Button>
      </div>
    );
  }

  if (!items || items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed bg-card p-10 text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          🍕
        </span>
        <h3 className="mt-4 text-lg font-semibold">No featured items yet</h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Approved menu items will appear here as soon as they are available.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item, index) => (
        <MenuCard key={item.id} item={item} index={index} />
      ))}
    </div>
  );
}
