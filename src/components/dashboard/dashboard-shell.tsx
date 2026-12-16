"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Menu,
  Pizza,
  PlusCircle,
  Receipt,
  ShoppingBag,
  Store,
  UserRound,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { m } from "motion/react";
import { Button } from "@/components/ui/button";
import { authClient, isSigningOut } from "@/lib/auth-client";
import { cn, isEffectivePremium } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
}

const customerNav: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/orders", label: "My Orders", icon: ShoppingBag },
  { href: "/dashboard/profile", label: "Profile Settings", icon: UserRound },
  { href: "/menu", label: "Browse Menu", icon: Store },
];

const vendorNav: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/vendor/menu", label: "My Menu Items", icon: UtensilsCrossed, exact: true },
  { href: "/dashboard/vendor/menu/new", label: "Add Menu Item", icon: PlusCircle },
  { href: "/dashboard/vendor/orders", label: "Customer Orders", icon: ClipboardList },
  { href: "/dashboard/vendor/subscription", label: "Subscription", icon: CreditCard },
  { href: "/dashboard/profile", label: "Profile Settings", icon: UserRound },
];

const adminNav: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
  { href: "/dashboard/admin/menu", label: "Manage Menu Items", icon: UtensilsCrossed },
  { href: "/dashboard/admin/transactions", label: "Transactions", icon: Receipt },
];

function navForRole(role: string): NavItem[] {
  if (role === "vendor") return vendorNav;
  if (role === "admin") return adminNav;
  return customerNav;
}

function isLinkActive(pathname: string, item: NavItem): boolean {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!isPending && !session && !isSigningOut()) {
      router.replace(`/login?returnTo=${encodeURIComponent(pathname || "/dashboard")}`);
    }
  }, [isPending, session, router, pathname]);

  if (isPending || !session) {
    return (
      <div className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-4 py-16">
        <p className="text-sm text-muted-foreground">Loading your workspace…</p>
      </div>
    );
  }

  const user = session.user;
  const role = user.role ?? "customer";
  const items = navForRole(role);
  const initials = (user.name || "P")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between gap-6 p-4">
      <div>
        <div className="flex items-center justify-between gap-2 px-2 pb-4">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Pizza className="size-4" />
            </span>
            <span className="text-sm uppercase tracking-[0.14em] text-muted-foreground">
              {role} workspace
            </span>
          </Link>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-label="Close dashboard navigation"
          >
            <X className="size-4" />
          </Button>
        </div>

        <nav aria-label="Dashboard navigation" className="space-y-1">
          {items.map((item) => {
            const active = isLinkActive(pathname, item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                )}
              >
                <item.icon className="size-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="rounded-2xl border border-sidebar-border bg-card p-3.5 shadow-sm">
        <div className="flex items-center gap-3">
          {user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.image}
              alt={user.name}
              className="size-10 shrink-0 rounded-full border object-cover"
            />
          ) : (
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
              {initials}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium capitalize text-primary">
            {role}
          </span>
          {role === "vendor" ? (
            <span className="rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize text-muted-foreground">
              {isEffectivePremium(user.subscriptionPlan, user.subscriptionExpiresAt)
                ? "Premium"
                : "Free"}{" "}
              plan
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col lg:flex-row">
      <div className="flex items-center justify-between border-b border-border/80 bg-card/60 px-4 py-3 lg:hidden">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          {role} dashboard
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={() => setMobileOpen((open) => !open)}
          aria-expanded={mobileOpen}
        >
          <Menu className="size-4" />
          Menu
        </Button>
      </div>

      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 flex bg-background/80 backdrop-blur-sm lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Dashboard navigation"
        >
          <aside className="h-full w-72 border-r border-sidebar-border bg-sidebar shadow-xl">
            {sidebarContent}
          </aside>
          <button
            type="button"
            className="flex-1"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation overlay"
          />
        </div>
      ) : null}

      <aside className="hidden w-68 shrink-0 border-r border-sidebar-border bg-sidebar/70 lg:block">
        <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">{sidebarContent}</div>
      </aside>

      {/*
        Opacity-only page transition: a transform here would turn this
        wrapper into the containing block for the fixed-position dialogs
        rendered inside dashboard pages.
      */}
      <m.div
        key={pathname}
        className="min-w-0 flex-1"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        {children}
      </m.div>
    </div>
  );
}
