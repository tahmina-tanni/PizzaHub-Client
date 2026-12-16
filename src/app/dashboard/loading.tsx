/**
 * Route-level loading UI for dashboard pages. It renders inside the dashboard
 * shell, so the sidebar stays visible while the next page segment loads.
 */
export default function DashboardLoading() {
  return (
    <main
      className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10"
      aria-busy="true"
    >
      <span className="sr-only">Loading…</span>
      <div aria-hidden className="space-y-6">
        <div className="space-y-3">
          <div className="h-4 w-28 animate-pulse rounded bg-muted" />
          <div className="h-8 w-56 animate-pulse rounded bg-muted" />
          <div className="h-4 w-80 max-w-full animate-pulse rounded bg-muted" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-24 animate-pulse rounded-2xl border bg-muted/60" />
          ))}
        </div>
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-28 animate-pulse rounded-2xl border bg-muted/60" />
          ))}
        </div>
      </div>
    </main>
  );
}
