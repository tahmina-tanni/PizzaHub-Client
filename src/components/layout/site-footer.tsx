import Link from "next/link";
import { Pizza } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/80 bg-card/60">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2 font-medium text-foreground">
          <Pizza className="size-4 text-primary" />
          PizzaHub
        </div>
        <nav className="flex flex-wrap items-center gap-4">
          <Link href="/menu" className="transition-colors hover:text-foreground">
            Browse menu
          </Link>
          <Link href="/dashboard" className="transition-colors hover:text-foreground">
            My orders
          </Link>
          <Link href="/login" className="transition-colors hover:text-foreground">
            Sign in
          </Link>
        </nav>
        <p>© PizzaHub. Baked with care.</p>
      </div>
    </footer>
  );
}
