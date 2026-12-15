"use client";

import { useState } from "react";
import { Pizza } from "lucide-react";
import { getMenuCategoryLabel } from "@/lib/constants";
import { cn } from "@/lib/utils";

const CATEGORY_FALLBACK_IMAGES: Record<string, string> = {
  "classic-pizza": "/images/menu/classic-pizza.webp",
  "vegetarian-pizzas": "/images/menu/vegetarian-pizzas.webp",
  "meat-lovers": "/images/menu/meat-lovers.webp",
  "gourmet-pizza": "/images/menu/gourmet-pizza.webp",
  "sides": "/images/menu/sides.webp",
  "beverages-desserts": "/images/menu/beverages-desserts.webp",
};

const DEFAULT_FALLBACK_IMAGE = CATEGORY_FALLBACK_IMAGES["classic-pizza"];
const MAX_PLACEHOLDER_DIMENSION = 32;

export function getMenuFallbackImage(category: string | null | undefined): string {
  if (category && CATEGORY_FALLBACK_IMAGES[category]) {
    return CATEGORY_FALLBACK_IMAGES[category];
  }
  return DEFAULT_FALLBACK_IMAGE;
}

function normalizeImageUrl(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed;
}

export function MenuItemImage({
  imageUrl,
  category,
  name,
  className,
  loading = "lazy",
  sizes,
}: {
  imageUrl?: string | null;
  category?: string | null;
  name: string;
  className?: string;
  loading?: "lazy" | "eager";
  sizes?: string;
}) {
  const primary = normalizeImageUrl(imageUrl);
  const fallback = getMenuFallbackImage(category);
  const [rejectedSrc, setRejectedSrc] = useState<string | null>(null);

  const rejectedPrimary = primary !== null && rejectedSrc === primary;
  const src = primary && !rejectedPrimary ? primary : fallback;
  const usingFallback = !primary || rejectedPrimary;
  const categoryLabel = category ? getMenuCategoryLabel(category) : "Menu item";
  const alt = usingFallback
    ? `${name} - ${categoryLabel} photo`
    : `${name} - ${categoryLabel}`;

  if (!src) {
    return (
      <div
        className={cn(
          "flex h-full w-full items-center justify-center bg-gradient-to-br from-accent to-secondary text-muted-foreground",
          className,
        )}
        role="img"
        aria-label={alt}
      >
        <Pizza className="size-10" />
      </div>
    );
  }

  return (
    // Menu images may be vendor-provided remote URLs (arbitrary hosts).
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      sizes={sizes}
      onLoad={(event) => {
        if (!primary || rejectedPrimary) return;
        const image = event.currentTarget;
        if (
          image.naturalWidth <= MAX_PLACEHOLDER_DIMENSION ||
          image.naturalHeight <= MAX_PLACEHOLDER_DIMENSION
        ) {
          setRejectedSrc(primary);
        }
      }}
      onError={() => {
        if (primary && !rejectedPrimary) setRejectedSrc(primary);
      }}
      className={cn("h-full w-full object-cover", className)}
    />
  );
}
