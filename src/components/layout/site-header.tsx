"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pizza } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils";
import { authClient, beginSignOut, clearSignOut } from "@/lib/auth-client";

export function SiteHeader() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [signingOut, setSigningOut] = useState(false);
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

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-semibold tracking-tight">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Pizza className="size-5" />
          </span>
          <span className="text-lg">PizzaHub</span>
        </Link>

        <nav className="ml-2 flex items-center gap-1 text-sm">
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
            <span className="hidden h-9 w-24 animate-pulse rounded-md bg-muted sm:block" />
          ) : user ? (
            <>
              <span className="hidden max-w-36 truncate text-sm text-muted-foreground sm:block">
                {user.name}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9 px-3"
                onClick={onSignOut}
                disabled={signingOut}
              >
                {signingOut ? "Signing out…" : "Sign out"}
              </Button>
            </>
          ) : (
            <>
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
            </>
          )}
        </div>
      </div>
    </header>
  );
}
