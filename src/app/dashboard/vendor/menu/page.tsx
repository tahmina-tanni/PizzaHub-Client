import type { Metadata } from "next";
import { VendorGuard } from "@/components/vendor/vendor-guard";
import { VendorMenuManager } from "@/components/vendor/vendor-menu-manager";

export const metadata: Metadata = {
  title: "My Menu Items",
  description: "Manage your PizzaHub vendor menu items and approval status.",
};

export default function VendorMenuPage() {
  return (
    <VendorGuard>
      <main className="flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <VendorMenuManager />
      </main>
    </VendorGuard>
  );
}
