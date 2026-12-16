import type { Metadata } from "next";
import { CustomerGuard } from "@/components/orders/customer-guard";
import {
  CustomerOrdersSkeleton,
  CustomerOrdersView,
} from "@/components/orders/customer-orders-view";

export const metadata: Metadata = {
  title: "My orders",
  description: "Track, review, and cancel your PizzaHub orders.",
};

function OrdersFallback() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
      <div className="h-4 w-24 animate-pulse rounded bg-muted" />
      <div className="mt-3 h-8 w-48 animate-pulse rounded bg-muted" />
      <div className="mt-8">
        <CustomerOrdersSkeleton />
      </div>
    </main>
  );
}

export default function CustomerOrdersPage() {
  return (
    <CustomerGuard fallback={<OrdersFallback />}>
      <CustomerOrdersView />
    </CustomerGuard>
  );
}
