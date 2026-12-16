"use client";

import Link from "next/link";
import { Menu } from "@base-ui/react/menu";
import { ChevronDown, LogOut } from "lucide-react";
import { accountLinksForRole, userInitials } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export interface ProfileMenuUser {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
}

export function UserAvatar({ user, className }: { user: ProfileMenuUser; className?: string }) {
  if (user.image) {
    return (
      // User avatars may come from OAuth providers on arbitrary hosts.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.image}
        alt=""
        aria-hidden
        className={cn("size-8 shrink-0 rounded-full border object-cover", className)}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary",
        className,
      )}
    >
      {userInitials(user.name)}
    </span>
  );
}

export function RoleBadge({ role }: { role: string }) {
  return (
    <span className="inline-flex rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium capitalize text-primary">
      {role}
    </span>
  );
}

const itemClass =
  "flex w-full cursor-default items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-foreground outline-none select-none data-[highlighted]:bg-muted data-[highlighted]:text-foreground";

/**
 * Header account menu. Base UI's Menu provides the accessibility behaviour:
 * arrow-key navigation, typeahead, Escape and outside-click dismissal, and
 * focus return to the trigger.
 */
export function ProfileMenu({
  user,
  onSignOut,
  signingOut,
}: {
  user: ProfileMenuUser;
  onSignOut: () => void;
  signingOut: boolean;
}) {
  const role = user.role ?? "customer";
  const links = accountLinksForRole(role);
  const displayName = user.name || "Your account";

  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label={`Account menu for ${displayName}`}
        className="flex h-9 items-center gap-2 rounded-full border border-border/80 bg-card py-0.5 pl-0.5 pr-2 text-sm shadow-sm transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[popup-open]:bg-muted"
      >
        <UserAvatar user={user} />
        <span className="max-w-28 truncate font-medium">{displayName}</span>
        <ChevronDown className="size-3.5 text-muted-foreground transition-transform duration-200 in-data-[popup-open]:rotate-180 motion-reduce:transition-none" />
      </Menu.Trigger>

      <Menu.Portal>
        <Menu.Positioner side="bottom" align="end" sideOffset={8} className="z-50 outline-none">
          <Menu.Popup className="w-64 origin-[var(--transform-origin)] rounded-2xl border bg-popover p-1.5 text-popover-foreground shadow-lg shadow-primary/5 outline-none transition-[opacity,scale] duration-150 ease-out data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 motion-reduce:transition-none">
            <div className="flex items-center gap-3 px-2.5 pb-2.5 pt-2">
              <UserAvatar user={user} className="size-10" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{displayName}</p>
                {user.email ? (
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                ) : null}
                <div className="mt-1">
                  <RoleBadge role={role} />
                </div>
              </div>
            </div>

            <div role="separator" className="-mx-1.5 my-1 h-px bg-border" />

            <Menu.Group>
              <Menu.GroupLabel className="px-2.5 pb-1 pt-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                {role === "admin" ? "Admin" : role === "vendor" ? "Vendor" : "Account"}
              </Menu.GroupLabel>
              {links.map((link) => (
                <Menu.LinkItem
                  key={link.href}
                  className={itemClass}
                  render={<Link href={link.href} />}
                >
                  <link.icon className="size-4 text-muted-foreground" aria-hidden />
                  {link.label}
                </Menu.LinkItem>
              ))}
            </Menu.Group>

            <div role="separator" className="-mx-1.5 my-1 h-px bg-border" />

            <Menu.Item
              className={cn(itemClass, "text-destructive data-[highlighted]:text-destructive")}
              disabled={signingOut}
              onClick={onSignOut}
            >
              <LogOut className="size-4" aria-hidden />
              {signingOut ? "Signing out…" : "Sign out"}
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
