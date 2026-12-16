"use client";

import { ErrorFallback } from "@/components/errors/error-fallback";

/** Error boundary for all routes; the root layout (header/footer) stays rendered. */
export default function RootError({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorFallback error={error} retry={retry} />;
}
