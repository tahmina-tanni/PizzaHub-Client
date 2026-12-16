"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Home, RefreshCw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Friendly fallback for route error boundaries. The thrown value is never
 * rendered: only Next.js's opaque `digest` reference is shown, so no internal
 * message, stack or secret can reach the page.
 */
export function ErrorFallback({
  error,
  retry,
  homeHref = "/",
  homeLabel = "Go to homepage",
  compact = false,
}: {
  error: unknown;
  retry: () => void;
  homeHref?: string;
  homeLabel?: string;
  compact?: boolean;
}) {
  const digest =
    error && typeof error === "object" && "digest" in error && typeof error.digest === "string"
      ? error.digest
      : null;

  useEffect(() => {
    // Developer-facing only (browser console); never shown in the UI.
    console.error("[pizzahub] Route error", error);
  }, [error]);

  return (
    <main
      className={cn(
        "mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 text-center",
        compact ? "py-16" : "py-24",
      )}
    >
      <span
        className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-2xl"
        aria-hidden
      >
        🍕
      </span>
      <h1 className="mt-5 text-2xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        This part of PizzaHub hit an unexpected problem. Your orders and account are safe.
        Please try again, or head back and continue browsing.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button type="button" className="h-10 gap-2 px-4" onClick={() => retry()}>
          <RefreshCw className="size-4" aria-hidden />
          Try again
        </Button>
        <Link
          href={homeHref}
          className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10 gap-2 px-4")}
        >
          <Home className="size-4" aria-hidden />
          {homeLabel}
        </Link>
      </div>
      {digest ? (
        <p className="mt-6 text-xs text-muted-foreground">Reference: {digest}</p>
      ) : null}
    </main>
  );
}
