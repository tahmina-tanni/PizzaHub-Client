import type { Metadata } from "next";
import { AdminGuard } from "@/components/admin/admin-guard";
import { AdminUsersManager } from "@/components/admin/admin-users-manager";

export const metadata: Metadata = {
  title: "Manage Users",
  description: "Manage registered PizzaHub customers, vendors, and admins.",
};

export default function AdminUsersPage() {
  return (
    <AdminGuard>
      <main className="flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <AdminUsersManager />
      </main>
    </AdminGuard>
  );
}
