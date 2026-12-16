import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Home } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you were looking for could not be found on PizzaHub.",
};

/**
 * Branded 404 for unmatched URLs and `notFound()` calls. Kept as a Server
 * Component with plain links, because the root not-found file ships with
 * every route.
 */
export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <div className="relative">
        <div className="absolute inset-0 rounded-full bg-primary/20 blur-2xl" aria-hidden />
        <span
          className="relative flex size-24 items-center justify-center rounded-[1.75rem] bg-gradient-to-br from-[oklch(0.83_0.13_82)] via-[oklch(0.72_0.17_55)] to-[oklch(0.57_0.2_35)] text-5xl shadow-lg shadow-primary/20"
          aria-hidden
        >
          🍕
        </span>
      </div>
      <p className="mt-8 text-xs font-medium uppercase tracking-[0.18em] text-primary">
        Error 404
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        This slice has gone missing
      </h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground sm:text-base">
        The page you were looking for doesn&apos;t exist or may have moved. Let&apos;s get you
        back to something delicious.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2 px-5 text-sm")}>
          <Home className="size-4" aria-hidden />
          Back to homepage
        </Link>
        <Link
          href="/menu"
          className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 gap-2 px-5 text-sm")}
        >
          Browse the menu
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </main>
  );
}
