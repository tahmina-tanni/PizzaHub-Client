import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerGuard } from "@/components/orders/customer-guard";
import {
  OrderDetailRoute,
  OrderDetailSkeleton,
} from "@/components/orders/order-detail-view";

export const metadata: Metadata = {
  title: "Order details",
  description: "Track the status of a PizzaHub order.",
};

export default function OrderDetailPage() {
  return (
    <CustomerGuard fallback={<OrderDetailSkeleton />}>
      <Suspense fallback={<OrderDetailSkeleton />}>
        <OrderDetailRoute />
      </Suspense>
    </CustomerGuard>
  );
}
