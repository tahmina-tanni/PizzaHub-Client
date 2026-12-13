"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AdminOverview } from "@/components/dashboard/admin-overview";
import { CustomerDashboard } from "@/components/dashboard/customer-dashboard";
import { VendorOverview } from "@/components/dashboard/vendor-overview";
import { authClient, isSigningOut } from "@/lib/auth-client";

export function DashboardView() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (!isPending && !session && !isSigningOut()) {
      router.replace("/login?returnTo=%2Fdashboard");
    }
  }, [isPending, session, router]);

  if (isPending || !session) {
    return (
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <p className="text-sm text-muted-foreground">Loading your dashboard…</p>
      </main>
    );
  }

  const user = session.user;
  const roleKey = user.role ?? "customer";

  if (roleKey === "customer") {
    return (
      <main className="flex-1 px-4 py-10 sm:px-6">
        <CustomerDashboard />
      </main>
    );
  }

  if (roleKey === "vendor") {
    return (
      <main className="flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <VendorOverview />
      </main>
    );
  }

  if (roleKey === "admin") {
    return (
      <main className="flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <AdminOverview />
      </main>
    );
  }

  return (
    <main className="flex-1 px-4 py-10 sm:px-6">
      <CustomerDashboard />
    </main>
  );
}
