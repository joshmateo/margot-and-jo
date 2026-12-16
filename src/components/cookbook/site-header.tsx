import Link from "next/link";
import { RoseCakeSvg } from "./motifs";

export function SiteHeader({ compact = false }: { compact?: boolean }) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--rule)] bg-[var(--porcelain)]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-3 sm:px-8">
        <Link
          href="/"
          className="group inline-flex items-center gap-3 text-[var(--ink)]"
        >
          <span className="flex h-7 w-7 items-center justify-center border border-[var(--lavender)] bg-[var(--blush)]/75 transition group-hover:bg-[var(--blush)]">
            <RoseCakeSvg className="h-4 w-4" />
          </span>
          <div className="flex items-baseline gap-2.5">
            <span className="text-sm font-semibold tracking-[0.12em] text-[var(--ink)] uppercase">
              Batter Together
            </span>
            {!compact && (
              <span className="hidden font-mono text-[11px] tracking-wider text-[var(--muted)] uppercase sm:inline">
                ED. 001 · CHANG &amp; MATEO
              </span>
            )}
          </div>
        </Link>

        <nav className="flex items-center gap-5 font-mono text-[11px] font-medium tracking-[0.1em] text-[var(--muted)] uppercase">
          <Link
            href="/#index"
            className="transition hover:text-[var(--ink)]"
          >
            01 Index
          </Link>
          <Link
            href="/#crew"
            className="hidden transition hover:text-[var(--ink)] sm:inline"
          >
            02 Crew
          </Link>
          <Link
            href="/#story"
            className="hidden transition hover:text-[var(--ink)] md:inline"
          >
            03 Essay
          </Link>
          <Link
            href="/home"
            className="border border-[var(--rule)] bg-[var(--gingham-blue-soft)] px-2.5 py-1 text-[var(--robin-ink)] transition hover:border-[var(--robin-ink)]/40"
            title="Smart Kitchen / Apple Home View"
          >
            Home View ↗
          </Link>
        </nav>
      </div>
    </header>
  );
}
