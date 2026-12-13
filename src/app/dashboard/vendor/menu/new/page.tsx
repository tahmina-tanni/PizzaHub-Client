import type { Metadata } from "next";
import { VendorGuard } from "@/components/vendor/vendor-guard";
import { VendorMenuForm } from "@/components/vendor/vendor-menu-form";

export const metadata: Metadata = {
  title: "Add Menu Item",
  description: "Create a new PizzaHub menu item for admin review.",
};

export default function AddVendorMenuItemPage() {
  return (
    <VendorGuard>
      <main className="flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <VendorMenuForm mode="create" />
      </main>
    </VendorGuard>
  );
}
