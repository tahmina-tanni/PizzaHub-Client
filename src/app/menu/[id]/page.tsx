import type { Metadata } from "next";
import { Suspense } from "react";
import {
  MenuDetailRoute,
  MenuDetailSkeleton,
} from "@/components/menu/menu-detail-view";

export const metadata: Metadata = {
  title: "Menu item",
  description: "View a PizzaHub menu item and place a direct order.",
};

export default function MenuItemPage() {
  return (
    <Suspense fallback={<MenuDetailSkeleton />}>
      <MenuDetailRoute />
    </Suspense>
  );
}
