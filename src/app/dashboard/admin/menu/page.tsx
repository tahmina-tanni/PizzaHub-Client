import type { Metadata } from "next";
import { AdminGuard } from "@/components/admin/admin-guard";
import { AdminMenuManager } from "@/components/admin/admin-menu-manager";

export const metadata: Metadata = {
  title: "Manage Menu Items",
  description: "Moderate vendor menu submissions and published PizzaHub items.",
};

export default function AdminMenuPage() {
  return (
    <AdminGuard>
      <main className="flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <AdminMenuManager />
      </main>
    </AdminGuard>
  );
}
