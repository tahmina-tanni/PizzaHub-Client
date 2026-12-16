"use client";

import "./globals.css";

/**
 * Last-resort boundary for errors in the root layout itself. It replaces the
 * whole document, so it brings its own <html>/<body> and global styles. No
 * error details are rendered.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-background px-4 font-sans text-foreground antialiased">
        <title>Something went wrong | PizzaHub</title>
        <main className="flex max-w-md flex-col items-center text-center">
          <span
            className="flex size-14 items-center justify-center rounded-2xl bg-primary text-2xl text-primary-foreground"
            aria-hidden
          >
            🍕
          </span>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight">PizzaHub is having trouble</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Something unexpected happened while loading the page. Please try again.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => retry()}
              className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Try again
            </button>
            {/* A full page load is intentional: the app shell itself failed. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              className="inline-flex h-10 items-center rounded-lg border bg-card px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Go to homepage
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
