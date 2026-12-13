import type { Metadata } from "next";
import { DashboardView } from "@/components/auth/dashboard-view";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your PizzaHub account overview.",
};

export default function DashboardPage() {
  return <DashboardView />;
}
