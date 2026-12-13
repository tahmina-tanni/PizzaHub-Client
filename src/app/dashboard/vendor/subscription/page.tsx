import type { Metadata } from "next";
import { VendorGuard } from "@/components/vendor/vendor-guard";
import { VendorSubscriptionView } from "@/components/vendor/vendor-subscription-view";

export const metadata: Metadata = {
  title: "Subscription",
  description: "View your PizzaHub vendor plan and active item allowance.",
};

export default function VendorSubscriptionPage() {
  return (
    <VendorGuard>
      <main className="flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <VendorSubscriptionView />
      </main>
    </VendorGuard>
  );
}
