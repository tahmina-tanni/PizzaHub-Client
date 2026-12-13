"use client";

import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, type ReactNode } from "react";
import { authClient, isSigningOut } from "@/lib/auth-client";

function AdminGuardDefaultFallback() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="h-44 animate-pulse rounded-2xl bg-muted" />
      </div>
    </main>
  );
}

function AdminGuardInner({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending || isSigningOut()) return;
    if (!session) {
      router.replace(`/login?returnTo=${encodeURIComponent(pathname || "/dashboard")}`);
      return;
    }
    if (session.user.role !== "admin") {
      router.replace("/dashboard");
    }
  }, [isPending, session, router, pathname]);

  if (isPending || !session || session.user.role !== "admin") {
    return fallback ?? <AdminGuardDefaultFallback />;
  }

  return <>{children}</>;
}

export function AdminGuard({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return (
    <Suspense fallback={fallback ?? <AdminGuardDefaultFallback />}>
      <AdminGuardInner fallback={fallback}>{children}</AdminGuardInner>
    </Suspense>
  );
}
