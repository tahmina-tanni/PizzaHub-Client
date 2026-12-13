import type { Metadata } from "next";
import { Suspense } from "react";
import { MenuBrowser } from "@/components/menu/menu-browser";
import { isMenuCategory } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Menu",
  description:
    "Browse approved pizzas, sides, appetizers, beverages, and desserts from local vendors.",
};

export default function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
      <div className="max-w-2xl animate-in fade-in slide-in-from-bottom-2">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
          Freshly approved
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          The PizzaHub menu
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
          Every item below comes from an approved, non-blocked vendor and is available
          right now. Search by name, filter by category or location, and sort by price.
        </p>
      </div>

      <div className="mt-8">
        <Suspense fallback={<MenuBrowserFallback />}>
          <MenuBrowserFromParams searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function MenuBrowserFromParams({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { category } = await searchParams;
  const initialCategory =
    typeof category === "string" && isMenuCategory(category) ? category : undefined;

  return <MenuBrowser key={initialCategory ?? "all"} initialCategory={initialCategory} />;
}

function MenuBrowserFallback() {
  return (
    <div className="space-y-6">
      <div className="h-28 animate-pulse rounded-2xl border bg-card" />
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
    </div>
  );
}
