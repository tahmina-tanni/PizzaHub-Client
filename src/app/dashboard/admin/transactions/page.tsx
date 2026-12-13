import type { Metadata } from "next";
import { AdminGuard } from "@/components/admin/admin-guard";
import { AdminTransactionsView } from "@/components/admin/admin-transactions-view";

export const metadata: Metadata = {
  title: "Transactions",
  description: "Read-only platform subscription transaction ledger.",
};

export default function AdminTransactionsPage() {
  return (
    <AdminGuard>
      <main className="flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <AdminTransactionsView />
      </main>
    </AdminGuard>
  );
}
