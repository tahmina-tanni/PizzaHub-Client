import {
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Receipt,
  ShoppingBag,
  UserRound,
  Users,
  UtensilsCrossed,
} from "lucide-react";

export interface AccountLink {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
}

const dashboardLink: AccountLink = { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard };
const profileLink: AccountLink = { href: "/dashboard/profile", label: "Profile settings", icon: UserRound };

/**
 * Role-appropriate account shortcuts for the header profile menu. Every route
 * listed here already exists; admins have no profile settings page.
 */
export function accountLinksForRole(role: string | null | undefined): AccountLink[] {
  if (role === "vendor") {
    return [
      dashboardLink,
      { href: "/dashboard/vendor/menu", label: "My menu items", icon: UtensilsCrossed },
      { href: "/dashboard/vendor/orders", label: "Customer orders", icon: ClipboardList },
      { href: "/dashboard/vendor/subscription", label: "Subscription", icon: CreditCard },
      profileLink,
    ];
  }
  if (role === "admin") {
    return [
      dashboardLink,
      { href: "/dashboard/admin/users", label: "Manage users", icon: Users },
      { href: "/dashboard/admin/menu", label: "Manage menu items", icon: UtensilsCrossed },
      { href: "/dashboard/admin/transactions", label: "Transactions", icon: Receipt },
    ];
  }
  return [
    dashboardLink,
    { href: "/dashboard/orders", label: "My orders", icon: ShoppingBag },
    profileLink,
  ];
}

export function userInitials(name: string | null | undefined): string {
  return (
    (name || "P")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "P"
  );
}
