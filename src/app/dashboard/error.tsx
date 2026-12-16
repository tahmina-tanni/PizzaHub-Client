"use client";

import { ErrorFallback } from "@/components/errors/error-fallback";

/** Dashboard error boundary; the dashboard shell and sidebar stay rendered. */
export default function DashboardError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <ErrorFallback
      error={error}
      retry={retry}
      homeHref="/dashboard"
      homeLabel="Back to dashboard"
      compact
    />
  );
}
