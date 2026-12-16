import type { ReactNode } from "react";
import { Github, Mark } from "@/ui/icons";
import { ALGORITHMS_HREF, HOME_HREF, REPO_URL, STRUCTURES_HREF } from "./routes";

const NAV = [
  { href: HOME_HREF, label: "Explore" },
  { href: `${HOME_HREF}#/lab`, label: "Lab" },
  { href: ALGORITHMS_HREF, label: "Algorithms" },
];

export interface Crumb {
  name: string;
  href: string;
}

export function Shell({ crumbs, children }: { crumbs: Crumb[]; children: ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 bg-ink px-3 py-2 text-surface focus:not-sr-only focus:fixed focus:left-2 focus:top-2"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-30 flex h-12 items-center gap-2 border-b border-rule bg-surface pr-2">
        <a
          href={HOME_HREF}
          className="flex h-12 items-center gap-2 px-3 text-ink"
          aria-label="Stride home"
        >
          <Mark />
          <span className="text-md font-semibold tracking-tight">Stride</span>
        </a>
        <nav aria-label="Primary" className="flex items-center">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              aria-current={item.href === crumbs.at(-1)?.href ? "page" : undefined}
              className={
                item.href === ALGORITHMS_HREF
                  ? "relative flex h-12 items-center px-2.5 text-sm text-ink after:absolute after:inset-x-2.5 after:bottom-0 after:h-0.5 after:bg-ink"
                  : "flex h-12 items-center px-2.5 text-sm text-ink-2 hover:text-ink"
              }
            >
              {item.label}
            </a>
          ))}
        </nav>
      </header>
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto max-w-[1240px] px-4 pb-16 outline-none sm:px-6"
      >
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="pt-5 text-sm text-ink-3">
            <ol className="flex flex-wrap items-center gap-x-2">
              {crumbs.map((c, i) => (
                <li key={c.href} className="flex items-center gap-x-2">
                  {i > 0 && <span aria-hidden="true">/</span>}
                  {i === crumbs.length - 1 ? (
                    <span aria-current="page">{c.name}</span>
                  ) : (
                    <a href={c.href} className="py-1 underline underline-offset-4 hover:text-ink">
                      {c.name}
                    </a>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        {children}
      </main>
      <footer className="mx-auto max-w-[1240px] px-4 pb-10 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-rule pt-6 text-sm text-ink-3">
          <span>Stride by Mahan Imanian · MIT licensed</span>
          <a href={ALGORITHMS_HREF} className="py-1 hover:text-ink">
            All algorithms
          </a>
          <a href={STRUCTURES_HREF} className="py-1 hover:text-ink">
            Data structures
          </a>
          <a href={REPO_URL} className="inline-flex items-center gap-1.5 py-1 hover:text-ink">
            <Github /> Source
          </a>
        </div>
      </footer>
    </>
  );
}
