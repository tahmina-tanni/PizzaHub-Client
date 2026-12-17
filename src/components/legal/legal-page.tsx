import Link from "next/link";
import type { ReactNode } from "react";

export interface LegalSection {
  id: string;
  title: string;
  content: ReactNode;
}

/**
 * Shared layout for the public legal pages (privacy policy, terms). Server
 * Component: static text, an on-page table of contents and cross-links.
 */
export function LegalPage({
  eyebrow,
  title,
  intro,
  updated,
  sections,
  related,
}: {
  eyebrow: string;
  title: string;
  intro: ReactNode;
  updated: string;
  sections: LegalSection[];
  related: { href: string; label: string };
}) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
      <header className="max-w-3xl">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">Last updated: {updated}</p>
        <div className="mt-5 space-y-3 text-sm leading-7 text-muted-foreground sm:text-base">
          {intro}
        </div>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[15rem_1fr]">
        <nav
          aria-label="On this page"
          className="h-fit rounded-2xl border bg-card p-5 text-sm lg:sticky lg:top-24"
        >
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em]">On this page</h2>
          <ol className="mt-3 space-y-2">
            {sections.map((section, index) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="flex gap-2 rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <span className="tabular-nums text-primary">{index + 1}.</span>
                  <span>{section.title}</span>
                </a>
              </li>
            ))}
          </ol>
          <p className="mt-5 border-t pt-4 text-muted-foreground">
            See also{" "}
            <Link
              href={related.href}
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              {related.label}
            </Link>
          </p>
        </nav>

        <div className="min-w-0 max-w-3xl space-y-10">
          {sections.map((section, index) => (
            <section key={section.id} id={section.id} className="scroll-mt-24">
              <h2 className="text-xl font-semibold tracking-tight">
                <span className="mr-2 tabular-nums text-primary">{index + 1}.</span>
                {section.title}
              </h2>
              <div className="mt-3 space-y-3 text-sm leading-7 text-muted-foreground sm:text-[0.95rem] [&_a]:font-medium [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_h3]:mt-5 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-foreground [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
                {section.content}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
