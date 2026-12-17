import Link from "next/link";
import { Pizza } from "lucide-react";
import { MENU_CATEGORIES } from "@/lib/constants";

/**
 * Genuine project links only. PizzaHub has no configured contact details or
 * social media accounts, so none are shown; the public source repositories
 * are the only verified external URLs.
 */
const sourceLinks = [
  { href: "https://github.com/tahmina-tanni/PizzaHub-Client", label: "PizzaHub client source code on GitHub", short: "Client" },
  { href: "https://github.com/tahmina-tanni/PizzaHub-Server", label: "PizzaHub server source code on GitHub", short: "Server" },
];

const exploreLinks = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Browse menu" },
  { href: "/dashboard", label: "My dashboard" },
];

const legalLinks = [
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
];

const accountLinks = [
  { href: "/login", label: "Sign in" },
  { href: "/register", label: "Create account" },
  { href: "/register?role=vendor", label: "Become a vendor" },
];

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden focusable="false" className={className}>
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

const linkClass =
  "rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <nav aria-label={title}>
      <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground">{title}</h2>
      <ul className="mt-4 space-y-2.5 text-sm">
        {links.map((link) => (
          <li key={link.label}>
            <Link href={link.href} className={linkClass}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border/80 bg-card/60">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr_1fr]">
        <div className="max-w-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-md font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Pizza className="size-5" />
            </span>
            <span className="text-lg">PizzaHub</span>
          </Link>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Hot pizza from approved local vendors. Browse the public menu, order in a few
            clicks, and follow every order from pending to accepted.
          </p>
          <div className="mt-5 flex items-center gap-2">
            {sourceLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${link.label} (opens in a new tab)`}
                className="inline-flex h-9 items-center gap-2 rounded-full border bg-background px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <GitHubIcon className="size-4" />
                {link.short}
              </a>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 md:contents">
          <FooterColumn title="Explore" links={exploreLinks} />
          <FooterColumn
            title="Categories"
            links={MENU_CATEGORIES.map((category) => ({
              href: `/menu?category=${category.value}`,
              label: category.label,
            }))}
          />
        </div>
        <FooterColumn title="Account" links={accountLinks} />
      </div>

      <div className="border-t border-border/70">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <p>© PizzaHub. Baked with care.</p>
            <nav aria-label="Legal">
              <ul className="flex flex-wrap items-center gap-x-4 gap-y-1">
                {legalLinks.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={linkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <p>Prices shown in BDT. Online payments are used only for vendor Premium plans.</p>
        </div>
      </div>
    </footer>
  );
}
