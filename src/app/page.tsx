import Link from "next/link";
import {
  ArrowRight,
  Beef,
  ChefHat,
  Clock3,
  CupSoda,
  Leaf,
  MapPin,
  Pizza,
  ShieldCheck,
  Soup,
} from "lucide-react";
import { FeaturedItems } from "@/components/menu/featured-items";
import { buttonVariants } from "@/components/ui/button";
import { MENU_CATEGORIES, type MenuCategory } from "@/lib/constants";
import { cn } from "@/lib/utils";

const categoryIcons: Record<MenuCategory, typeof Pizza> = {
  "classic-pizza": Pizza,
  "vegetarian-pizzas": Leaf,
  "meat-lovers": Beef,
  "gourmet-pizza": ChefHat,
  sides: Soup,
  "beverages-desserts": CupSoda,
};

const highlights = [
  {
    icon: MapPin,
    title: "Local vendors",
    description: "Browse approved kitchens in your city and see exactly where your pizza is baked.",
  },
  {
    icon: Clock3,
    title: "Clear order status",
    description: "Follow every order from pending to accepted with a live status timeline.",
  },
  {
    icon: ShieldCheck,
    title: "Private by design",
    description: "Only you can see and cancel your orders. Every request is checked on the server.",
  },
];

export default function Home() {
  return (
    <main className="flex-1">
      <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
        <div className="animate-in fade-in slide-in-from-bottom-3 duration-500">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <Pizza className="size-3.5" />
            Fresh from local kitchens
          </span>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Hot pizza,
            <span className="text-primary"> straight from your neighbourhood.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            PizzaHub brings approved local vendors and their best pies into one warm,
            simple menu. Search, compare prices, and order in a few clicks.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/menu"
              className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2 px-5 text-sm")}
            >
              Browse the menu
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 px-5 text-sm",
              )}
            >
              Track my orders
            </Link>
          </div>
          <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-border/70 pt-6">
            {[
              ["6", "Categories"],
              ["1", "Tap ordering"],
              ["100%", "Local vendors"],
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="text-2xl font-semibold text-foreground">{value}</dt>
                <dd className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">
                  {label}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-md animate-in fade-in zoom-in-95 duration-700">
          <div className="absolute inset-6 rounded-full bg-primary/20 blur-3xl" aria-hidden />
          <div className="relative rotate-2 rounded-[2rem] border bg-card p-5 shadow-xl shadow-primary/10 transition-transform duration-500 hover:rotate-0">
            <div className="flex aspect-square items-center justify-center rounded-[1.5rem] bg-gradient-to-br from-[oklch(0.83_0.13_82)] via-[oklch(0.72_0.17_55)] to-[oklch(0.57_0.2_35)]">
              <span className="text-8xl drop-shadow-lg" role="img" aria-label="Pizza">
                🍕
              </span>
            </div>
            <div className="mt-4">
              <p className="text-sm font-semibold">Freshly baked, locally sourced</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Discover approved items from local kitchens.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-border/70 bg-card/50">
        <div className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-12 sm:grid-cols-3 sm:px-6">
          {highlights.map((highlight) => (
            <div key={highlight.title} className="rounded-2xl border bg-card p-5 shadow-sm">
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <highlight.icon className="size-5" />
              </span>
              <h2 className="mt-4 text-base font-semibold">{highlight.title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {highlight.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
              Fresh picks
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              Featured items
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Real items from approved local vendors, ready to order right now.
            </p>
          </div>
          <Link
            href="/menu"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-primary transition-colors hover:text-primary/80"
          >
            View the full menu
            <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-8">
          <FeaturedItems />
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
              Explore the menu
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              Pizza categories
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Jump straight to the slices, sides, and sweet finishes you are craving.
            </p>
          </div>
          <Link
            href="/menu"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-primary transition-colors hover:text-primary/80"
          >
            View the full menu
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {MENU_CATEGORIES.map((category, index) => {
            const Icon = categoryIcons[category.value];
            return (
              <Link
                key={category.value}
                href={`/menu?category=${category.value}`}
                style={{
                  animationDelay: `${Math.min(index, 5) * 60}ms`,
                  animationFillMode: "both",
                }}
                className="group flex animate-in fade-in slide-in-from-bottom-2 flex-col items-center gap-3 rounded-2xl border bg-card px-3 py-6 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-6" />
                </span>
                <span className="text-sm font-medium leading-5">{category.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 rounded-3xl bg-primary px-6 py-10 text-primary-foreground sm:flex-row sm:items-center sm:px-10">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Hungry already?</h2>
            <p className="mt-2 max-w-xl text-sm text-primary-foreground/80">
              The full menu is public. Sign in only when you are ready to place an order.
            </p>
          </div>
          <Link
            href="/menu"
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-primary-foreground px-5 text-sm font-medium text-primary transition-transform hover:-translate-y-0.5"
          >
            See what&apos;s baking
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
