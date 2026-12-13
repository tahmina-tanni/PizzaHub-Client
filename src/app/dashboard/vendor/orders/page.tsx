import type { Metadata } from "next";
import { VendorGuard } from "@/components/vendor/vendor-guard";
import { VendorOrdersInbox } from "@/components/vendor/vendor-orders-inbox";

export const metadata: Metadata = {
  title: "Customer Orders",
  description: "Review and respond to incoming PizzaHub customer orders.",
};

export default function VendorOrdersPage() {
  return (
    <VendorGuard>
      <main className="flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <VendorOrdersInbox />
      </main>
    </VendorGuard>
  );
}
