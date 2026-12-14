import type { Metadata } from "next";
import { Suspense } from "react";
import { VendorGuard } from "@/components/vendor/vendor-guard";
import { VendorPaymentCancelView } from "@/components/vendor/vendor-payment-result";

export const metadata: Metadata = {
  title: "Subscription Checkout Cancelled",
  description: "Your PizzaHub Premium subscription checkout was cancelled.",
};

export default function VendorSubscriptionCancelPage() {
  return (
    <VendorGuard>
      <main className="flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <Suspense
          fallback={
            <div className="mx-auto h-56 max-w-xl animate-pulse rounded-2xl bg-muted/60" />
          }
        >
          <VendorPaymentCancelView />
        </Suspense>
      </main>
    </VendorGuard>
  );
}
