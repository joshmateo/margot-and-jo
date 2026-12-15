import Link from "next/link";
import { KitchenDoodle } from "./doodles";

export function SiteHeader({ compact = false }: { compact?: boolean }) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--ink)]/10 bg-[var(--paper)]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
        <Link
          href="/"
          className="group inline-flex items-center gap-2.5 text-[var(--ink)]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--butter)] text-[var(--raspberry)] ring-1 ring-[var(--ink)]/10 transition group-hover:rotate-[-8deg]">
            <KitchenDoodle kind="whisk" className="h-5 w-5" />
          </span>
          <div>
            <span className="font-display block text-lg font-semibold leading-none tracking-tight">
              Batter Together
            </span>
            {!compact && (
              <span className="font-hand text-sm text-[var(--walnut)]">
                Margot &amp; Jo’s Family Cookbook
              </span>
            )}
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm font-medium text-[var(--walnut)]">
          <Link
            href="/#picker"
            className="rounded-full px-3 py-1.5 transition hover:bg-[var(--butter)] hover:text-[var(--ink)]"
          >
            What to Bake?
          </Link>
          <Link
            href="/#chapters"
            className="rounded-full px-3 py-1.5 transition hover:bg-[var(--butter)] hover:text-[var(--ink)]"
          >
            Chapters
          </Link>
          <Link
            href="/#story"
            className="hidden sm:inline-block rounded-full px-3 py-1.5 transition hover:bg-[var(--butter)] hover:text-[var(--ink)]"
          >
            Our Story
          </Link>
          <Link
            href="/home"
            className="rounded-full border border-[var(--ink)]/12 bg-[var(--butter)]/70 px-3 py-1.5 text-[var(--ink)] transition hover:bg-[var(--butter)]"
            title="Smart Kitchen / Apple Home View"
          >
            Home View
          </Link>
        </nav>
      </div>
    </header>
  );
}
