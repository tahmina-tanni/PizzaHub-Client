import type { Metadata } from "next";
import { Suspense } from "react";
import { VendorGuard } from "@/components/vendor/vendor-guard";
import {
  VendorOrderDetailSkeleton,
  VendorOrderDetailView,
} from "@/components/vendor/vendor-order-detail-view";

export const metadata: Metadata = {
  title: "Vendor Order Details",
  description: "Inspect and respond to a PizzaHub customer order.",
};

export default function VendorOrderDetailPage() {
  return (
    <VendorGuard>
      <main className="flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <Suspense fallback={<VendorOrderDetailSkeleton />}>
          <VendorOrderDetailView />
        </Suspense>
      </main>
    </VendorGuard>
  );
}
