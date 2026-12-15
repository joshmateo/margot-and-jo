import Link from "next/link";
import { RoseCakeSvg } from "./motifs";

export function SiteHeader({ compact = false }: { compact?: boolean }) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--lavender)]/35 bg-[var(--porcelain)]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3 sm:px-8">
        <Link
          href="/"
          className="group inline-flex items-center gap-2.5 text-[var(--ink)]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--blush)] ring-1 ring-[var(--lavender)]/50 transition group-hover:scale-105">
            <RoseCakeSvg className="h-6 w-6" />
          </span>
          <div>
            <span className="font-display block text-base tracking-wide text-[var(--ink)] sm:text-lg">
              BATTER TOGETHER
            </span>
            {!compact && (
              <span className="block text-[11px] font-semibold tracking-wider text-[var(--lavender-deep)] uppercase">
                Christine Chang &amp; Margot Mateo
              </span>
            )}
          </div>
        </Link>

        <nav className="flex items-center gap-1 text-xs font-semibold text-[var(--lavender-deep)] sm:gap-2 sm:text-sm">
          <Link
            href="/#picker"
            className="rounded-full px-3 py-1.5 transition hover:bg-[var(--blush)]/70 hover:text-[var(--rose-ink)]"
          >
            What to Bake?
          </Link>
          <Link
            href="/#chapters"
            className="rounded-full px-3 py-1.5 transition hover:bg-[var(--blush)]/70 hover:text-[var(--rose-ink)]"
          >
            Contents
          </Link>
          <Link
            href="/#story"
            className="hidden rounded-full px-3 py-1.5 transition hover:bg-[var(--blush)]/70 hover:text-[var(--rose-ink)] sm:inline-block"
          >
            Introduction
          </Link>
          <Link
            href="/home"
            className="rounded-full border border-[var(--lavender)]/60 bg-[var(--gingham-blue-soft)] px-3 py-1.5 text-[var(--robin-ink)] transition hover:bg-[var(--robin-egg)]/60"
            title="Smart Kitchen / Apple Home View"
          >
            Home View
          </Link>
        </nav>
      </div>
    </header>
  );
}
