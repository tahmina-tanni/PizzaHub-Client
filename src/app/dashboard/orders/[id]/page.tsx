import type { Metadata } from "next";
import { Suspense } from "react";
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
    <Suspense fallback={<OrderDetailSkeleton />}>
      <OrderDetailRoute />
    </Suspense>
  );
}
