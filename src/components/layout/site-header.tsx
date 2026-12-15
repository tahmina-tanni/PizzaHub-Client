"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, Pizza, X } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils";
import { authClient, beginSignOut, clearSignOut } from "@/lib/auth-client";

export function SiteHeader() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [signingOut, setSigningOut] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = session?.user;

  async function onSignOut() {
    setSigningOut(true);
    beginSignOut();
    try {
      const { error } = await authClient.signOut();
      if (error) {
        clearSignOut();
        toast.error(error.message ?? "Unable to sign out.");
        return;
      }

      toast.success("Signed out.");
      router.replace("/");
      router.refresh();

      // Clear the sign-out guard once navigation to "/" commits (or after a brief fallback)
      // so protected-route redirects immediately resume for subsequent visits.
      const startedAt = Date.now();
      const releaseWhenHome = () => {
        if (window.location.pathname === "/" || Date.now() - startedAt > 2000) {
          clearSignOut();
          return;
        }
        window.setTimeout(releaseWhenHome, 50);
      };
      releaseWhenHome();
    } catch {
      clearSignOut();
      toast.error("Unable to sign out.");
    } finally {
      setSigningOut(false);
    }
  }

  function closeMobileMenu() {
    setMobileOpen(false);
  }

  async function handleSignOut() {
    closeMobileMenu();
    await onSignOut();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-semibold tracking-tight" onClick={closeMobileMenu}>
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Pizza className="size-5" />
          </span>
          <span className="text-lg">PizzaHub</span>
        </Link>

        <nav className="ml-2 hidden items-center gap-1 text-sm md:flex">
          <Link
            href="/menu"
            className="rounded-md px-3 py-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            Menu
          </Link>
          <Link
            href="/dashboard"
            className="rounded-md px-3 py-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            Dashboard
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          {isPending ? (
            <span className="hidden h-9 w-24 animate-pulse rounded-md bg-muted md:block" />
          ) : user ? (
            <>
              <span className="hidden max-w-36 truncate text-sm text-muted-foreground md:block">
                {user.name}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="hidden h-9 px-3 md:inline-flex"
                onClick={handleSignOut}
                disabled={signingOut}
              >
                {signingOut ? "Signing out…" : "Sign out"}
              </Button>
            </>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link
                href="/login"
                className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "h-9 px-3")}
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className={cn(buttonVariants({ size: "sm" }), "h-9 px-3")}
              >
                Create account
              </Link>
            </div>
          )}

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-site-nav"
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      {mobileOpen ? (
        <div id="mobile-site-nav" className="border-t border-border/80 bg-background md:hidden">
          <nav className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-3 sm:px-6">
            <Link
              href="/menu"
              className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              onClick={closeMobileMenu}
            >
              Menu
            </Link>
            <Link
              href="/dashboard"
              className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              onClick={closeMobileMenu}
            >
              Dashboard
            </Link>

            <div className="mt-2 border-t border-border/70 pt-3">
              {isPending ? (
                <span className="block h-9 w-24 animate-pulse rounded-md bg-muted" />
              ) : user ? (
                <div className="flex flex-col gap-3">
                  <p className="truncate px-3 text-sm text-muted-foreground">{user.name}</p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-9 w-full justify-center"
                    onClick={handleSignOut}
                    disabled={signingOut}
                  >
                    {signingOut ? "Signing out…" : "Sign out"}
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/login"
                    className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-9 w-full justify-center")}
                    onClick={closeMobileMenu}
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    className={cn(buttonVariants({ size: "sm" }), "h-9 w-full justify-center")}
                    onClick={closeMobileMenu}
                  >
                    Create account
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
