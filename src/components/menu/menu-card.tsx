"use client";

import Link from "next/link";
import { Crown, MapPin, Pizza } from "lucide-react";
import { getMenuCategoryLabel } from "@/lib/constants";
import type { PublicMenuItem } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

export function MenuCard({ item, index = 0 }: { item: PublicMenuItem; index?: number }) {
  return (
    <Link
      href={`/menu/${item.id}`}
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms`, animationFillMode: "both" }}
      className="group flex animate-in fade-in slide-in-from-bottom-2 flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {item.imageUrl ? (
          // Menu images are vendor-provided URLs, so next/image remote patterns
          // would need to be opened to arbitrary hosts.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.imageUrl}
            alt={item.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-accent to-secondary text-muted-foreground">
            <Pizza className="size-10" />
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium text-foreground shadow-sm backdrop-blur">
          {getMenuCategoryLabel(item.category)}
        </span>
        {item.vendor.isPremium ? (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-500/95 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
            <Crown className="size-3" />
            Premium
          </span>
        ) : null}
        <span className="absolute bottom-3 right-3 rounded-full bg-primary px-3 py-1 text-sm font-semibold text-primary-foreground shadow-sm">
          {formatPrice(item.price)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 text-base font-semibold tracking-tight">{item.name}</h3>
        <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">
          {item.description}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-xs text-muted-foreground">
          <span className="truncate font-medium text-foreground/80">{item.vendor.name}</span>
          <span className="inline-flex shrink-0 items-center gap-1">
            <MapPin className="size-3.5" />
            {item.location ?? item.vendor.location ?? "Location not set"}
          </span>
        </div>

        <span className="mt-3 inline-flex w-full items-center justify-center rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-sm font-medium text-primary transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
          View Details
        </span>
      </div>
    </Link>
  );
}
