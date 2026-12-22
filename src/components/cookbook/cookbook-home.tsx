"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type {
  CookbookData,
  HeritageTag,
  KidLevel,
  Recipe,
} from "@/lib/cookbook/types";
import {
  CULTURAL_GLOSSARY,
  KITCHEN_CREW,
  kidLevelLabel,
} from "@/lib/cookbook";
import { BotanicalSprigSvg, RibbonBowSvg, WavyDivider } from "./motifs";

export function CookbookHome({ cookbook }: { cookbook: CookbookData }) {
  const router = useRouter();
  const [heritageFilter, setHeritageFilter] = useState<HeritageTag | "all">("all");
  const [kidFilter, setKidFilter] = useState<KidLevel | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const recipeNumberMap = useMemo(() => {
    const map = new Map<string, string>();
    cookbook.recipes.forEach((r, idx) => {
      map.set(r.slug, String(idx + 1).padStart(2, "0"));
    });
    return map;
  }, [cookbook.recipes]);

  const isFiltering =
    heritageFilter !== "all" ||
    kidFilter !== "all" ||
    searchQuery.trim().length > 0;

  const filteredRecipes = useMemo(() => {
    return cookbook.recipes.filter((recipe) => {
      if (
        heritageFilter !== "all" &&
        !recipe.funMeta.heritage.includes(heritageFilter)
      ) {
        return false;
      }
      if (kidFilter !== "all" && recipe.funMeta.kidLevel !== kidFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const inTitle = recipe.title.toLowerCase().includes(q);
        const inStory = recipe.story.some((p) => p.toLowerCase().includes(q));
        const inIng = recipe.ingredients.some((i) =>
          i.raw.toLowerCase().includes(q),
        );
        return inTitle || inStory || inIng;
      }
      return true;
    });
  }, [cookbook.recipes, heritageFilter, kidFilter, searchQuery]);

  function handleSurpriseMe() {
    const pool = filteredRecipes.length > 0 ? filteredRecipes : cookbook.recipes;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    router.push(`/recipes/${pick.slug}`);
  }

  return (
    <div className="bg-[var(--porcelain)]">
      {/* Swiss Broadsheet Hero — 7-Col Typographic Spine / 5-Col Gingham Portrait Plate */}
      <section className="border-b border-[var(--rule)]">
        <div className="mx-auto grid max-w-[1440px] lg:grid-cols-12">
          {/* Left 7 Columns: Swiss Editorial Typography */}
          <div className="flex flex-col justify-between border-b border-[var(--rule)] px-5 py-12 sm:px-8 sm:py-16 lg:col-span-7 lg:border-r lg:border-b-0 lg:px-12 lg:py-20">
            <div>
              {/* Eyebrow + Print-Proof Pastel Swatches */}
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1" aria-hidden="true">
                  <span className="h-2.5 w-2.5 bg-[var(--rose)]" />
                  <span className="h-2.5 w-2.5 bg-[var(--robin-egg)]" />
                  <span className="h-2.5 w-2.5 bg-[var(--lavender)]" />
                  <span className="h-2.5 w-2.5 bg-[var(--matcha-note)]" />
                </span>
                <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-[var(--muted)] uppercase">
                  MONOGRAPH 001 · CHRISTINE CHANG &amp; MARGOT MATEO
                </span>
              </div>

              <h1 className="mt-7 text-5xl font-semibold leading-[0.96] tracking-[-0.035em] text-[var(--ink)] sm:text-7xl">
                Batter
                <br />
                Together<span className="text-[var(--rose)]">.</span>
              </h1>

              <p className="font-story mt-5 text-2xl italic leading-snug text-[var(--lavender-deep)] sm:text-3xl">
                From First Whisks to Five Years Old: Growing Up in the Kitchen
              </p>

              <div className="mt-6 flex items-center gap-4">
                <BotanicalSprigSvg className="h-4 w-24 shrink-0" />
                <span className="h-px flex-1 bg-[var(--rule)]" />
              </div>

              <p className="font-story mt-6 max-w-[54ch] text-lg leading-relaxed text-[var(--ink)]/85 sm:text-xl">
                An heirloom family cookbook braiding Taiwanese roots (
                <em>LaoLao’s Kitchen</em>) and Jewish traditions (
                <em>Cooking with Bubbee</em>) — built for both Sunday reading
                and flour-dusted kitchen counters.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <a
                  href="#index"
                  className="bg-[var(--ink)] px-6 py-3 font-mono text-xs font-medium tracking-[0.12em] text-white uppercase transition hover:bg-[var(--rose-ink)]"
                >
                  Browse 32 Recipes ↓
                </a>
                <button
                  type="button"
                  onClick={handleSurpriseMe}
                  className="border border-[var(--ink)]/25 bg-[var(--porcelain)] px-5 py-3 font-mono text-xs font-medium tracking-[0.12em] text-[var(--ink)] uppercase transition hover:border-[var(--rose-ink)] hover:bg-[var(--blush)]/45 hover:text-[var(--rose-ink)]"
                >
                  Surprise Us ↗
                </button>
                <a
                  href="#story"
                  className="px-3 py-3 font-mono text-xs tracking-[0.1em] text-[var(--muted)] uppercase underline decoration-[var(--rule)] underline-offset-4 transition hover:text-[var(--ink)]"
                >
                  Read Introduction
                </a>
              </div>
            </div>

            {/* Swiss 4-Column Architectural Spec Strip */}
            <dl className="mt-14 grid grid-cols-2 gap-6 border-t border-[var(--rule)] pt-6 sm:grid-cols-4">
              <div>
                <dt className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)] uppercase">
                  Chapters
                </dt>
                <dd className="tabular-nums mt-1 text-2xl font-semibold tracking-tight text-[var(--ink)]">
                  07
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)] uppercase">
                  Recipes
                </dt>
                <dd className="tabular-nums mt-1 text-2xl font-semibold tracking-tight text-[var(--ink)]">
                  32
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)] uppercase">
                  Family Notes
                </dt>
                <dd className="tabular-nums mt-1 text-2xl font-semibold tracking-tight text-[var(--ink)]">
                  25
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)] uppercase">
                  Secret Ing.
                </dt>
                <dd className="mt-1 font-story text-xl italic text-[var(--rose-ink)]">
                  L-O-V-E
                </dd>
              </div>
            </dl>
          </div>

          {/* Right 5 Columns: Powder Blue Gingham Plate + Megan Jo Portrait */}
          <div className="gingham-blue flex flex-col items-center justify-center px-6 py-12 sm:px-10 lg:col-span-5 lg:py-14">
            <figure className="relative w-full max-w-[380px]">
              {/* Subtle Print-Proof Ribbon Bow Accent */}
              <div className="pointer-events-none relative z-10 -mb-5 flex justify-center">
                <RibbonBowSvg className="h-12 w-28 drop-shadow-xs" />
              </div>

              <div className="border-2 border-[var(--lavender)] bg-white p-2.5 shadow-lg shadow-[#5E537D]/10">
                <div className="relative aspect-[3/4] overflow-hidden">
                  <Image
                    src="/images/proofs/family-kitchen-color.jpg"
                    alt="Josh holding Baby Jo, Margot raising her hands joyfully, and Christine smiling by their pastel blue stand mixer"
                    fill
                    priority
                    sizes="(max-width: 1024px) 90vw, 380px"
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-2.5 flex items-baseline justify-between gap-3 border-t border-[var(--rule)] pt-2.5">
                  <span className="font-mono text-[10px] tracking-[0.12em] text-[var(--muted)] uppercase">
                    FIG. 01 · MEGAN JO
                  </span>
                  <span className="font-hand text-lg leading-none text-[var(--rose-ink)]">
                    “Margot, mix!”
                  </span>
                </figcaption>
              </div>
            </figure>
          </div>
        </div>
      </section>

      {/* 01 / Recipe Index & Swiss Filter Toolbar */}
      <section id="index" className="mx-auto max-w-[1440px] px-5 pt-14 pb-20 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-6 border-b border-[var(--rule)] pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[var(--lavender-deep)] uppercase">
              01 / TABLE OF CONTENTS
            </p>
            <h2 className="mt-1.5 text-3xl font-semibold tracking-[-0.025em] text-[var(--ink)] sm:text-4xl">
              The Recipe Index
            </h2>
          </div>

          {/* Crisp Hairline Filter Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter recipes or ingredients..."
              className="w-full border border-[var(--rule)] bg-[var(--sugar-cloud)] px-3.5 py-2 text-xs text-[var(--ink)] placeholder:text-[var(--muted)]/75 focus:border-[var(--ink)] focus:bg-white focus:outline-none sm:w-56"
            />

            <div className="flex border border-[var(--rule)] bg-white font-mono text-[10px] tracking-[0.08em] uppercase">
              {(["all", "taiwanese", "jewish", "family"] as const).map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setHeritageFilter(tag)}
                  className={`border-r border-[var(--rule)] px-2.5 py-2 last:border-r-0 transition ${
                    heritageFilter === tag
                      ? "bg-[var(--ink)] text-white"
                      : "text-[var(--muted)] hover:bg-[var(--sugar-cloud)] hover:text-[var(--ink)]"
                  }`}
                >
                  {tag === "all"
                    ? "All"
                    : tag === "taiwanese"
                      ? "Taiwanese"
                      : tag === "jewish"
                        ? "Jewish"
                        : "Family"}
                </button>
              ))}
            </div>

            <div className="flex border border-[var(--rule)] bg-white font-mono text-[10px] tracking-[0.08em] uppercase">
              {(["all", "toddler-helper", "little-chef", "family-project"] as const).map(
                (lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setKidFilter(lvl)}
                    className={`border-r border-[var(--rule)] px-2.5 py-2 last:border-r-0 transition ${
                      kidFilter === lvl
                        ? "bg-[var(--rose-ink)] text-white"
                        : "text-[var(--muted)] hover:bg-[var(--sugar-cloud)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {lvl === "all"
                      ? "Any Age"
                      : lvl === "toddler-helper"
                        ? "Toddler"
                        : lvl === "little-chef"
                          ? "Kid Chef"
                          : "Project"}
                  </button>
                ),
              )}
            </div>
          </div>
        </div>

        {/* Filtered Flat Ledger View */}
        {isFiltering ? (
          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-[var(--muted)] uppercase">
              <span>
                Showing {filteredRecipes.length} of {cookbook.recipes.length}{" "}
                recipes
              </span>
              <button
                type="button"
                onClick={() => {
                  setHeritageFilter("all");
                  setKidFilter("all");
                  setSearchQuery("");
                }}
                className="text-[var(--rose-ink)] underline underline-offset-4"
              >
                Reset Filters
              </button>
            </div>
            <div className="border-t border-[var(--rule)]">
              {filteredRecipes.map((recipe) => (
                <RecipeLedgerRow
                  key={recipe.slug}
                  recipe={recipe}
                  indexNo={recipeNumberMap.get(recipe.slug) || "00"}
                />
              ))}
            </div>
          </div>
        ) : (
          /* 7-Chapter 4/8 Swiss Broadsheet Ledgers */
          <div className="divide-y divide-[var(--rule)]">
            {cookbook.chapters.map((chapter) => {
              const chapterRecipes = cookbook.recipes.filter(
                (r) => r.chapterId === chapter.id,
              );
              const isPinkGingham = chapter.number % 2 === 1;

              return (
                <div
                  key={chapter.id}
                  id={chapter.id}
                  className="grid scroll-mt-20 gap-8 py-12 lg:grid-cols-12 lg:gap-12"
                >
                  {/* Left 4-Column Architectural Chapter Rail */}
                  <div className="lg:col-span-4">
                    <div
                      className={`${
                        isPinkGingham ? "gingham-pink" : "gingham-blue"
                      } h-9 w-full border border-[var(--lavender)]/55`}
                    />
                    <div className="mt-4 flex items-baseline justify-between font-mono text-[11px] tracking-[0.14em] text-[var(--muted)] uppercase">
                      <span>CH. 0{chapter.number} / 07</span>
                      <span>
                        {String(chapter.recipeCount).padStart(2, "0")} RECIPES
                      </span>
                    </div>
                    <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[var(--ink)]">
                      {chapter.title}
                    </h3>
                    <p className="font-story mt-2 text-base italic leading-relaxed text-[var(--muted)]">
                      {chapter.subtitle}
                    </p>

                    {chapter.number === 2 && (
                      <figure className="mt-6 max-w-[230px] border border-[var(--lavender)]/70 bg-white p-1.5">
                        <div className="relative aspect-[3/4] overflow-hidden">
                          <Image
                            src="/images/proofs/margot-sprinkles-cake.jpg"
                            alt="Margot sprinkling colorful confetti onto a two-tier chocolate cake"
                            fill
                            sizes="230px"
                            className="object-cover"
                          />
                        </div>
                        <figcaption className="mt-1.5 font-mono text-[10px] tracking-[0.1em] text-[var(--muted)] uppercase">
                          FIG. 02 · CELEBRATION BAKES
                        </figcaption>
                      </figure>
                    )}
                  </div>

                  {/* Right 8-Column Hairline Recipe Ledger */}
                  <div className="border-t border-[var(--rule)] lg:col-span-8">
                    {chapterRecipes.map((recipe) => (
                      <RecipeLedgerRow
                        key={recipe.slug}
                        recipe={recipe}
                        indexNo={recipeNumberMap.get(recipe.slug) || "00"}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 02 / Meet the Kitchen Crew & Cultural Glossary */}
      <section
        id="crew"
        className="border-y border-[var(--rule)] bg-[var(--sugar-cloud)]"
      >
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[var(--lavender-deep)] uppercase">
                02 / CAST OF VOICES
              </p>
              <h2 className="mt-1.5 text-3xl font-semibold tracking-[-0.025em] text-[var(--ink)]">
                The Kitchen Crew
              </h2>
              <p className="font-story mt-3 text-lg italic leading-relaxed text-[var(--muted)]">
                Every recipe carries real family marginalia — Margot’s
                unfiltered commentary, LaoLao’s instinct, and Bubbee’s timeless
                rules.
              </p>
            </div>

            <div className="grid grid-cols-1 border-t border-l border-[var(--rule)] sm:grid-cols-2 lg:col-span-8">
              {KITCHEN_CREW.map((member, idx) => (
                <div
                  key={member.id}
                  className="border-r border-b border-[var(--rule)] bg-white p-5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-[10px] tracking-[0.12em] text-[var(--muted)] uppercase">
                      {String(idx + 1).padStart(2, "0")} · {member.role}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-lg font-semibold text-[var(--ink)]">
                    {member.name}
                  </h3>
                  <p className="font-story mt-1.5 text-base leading-relaxed text-[var(--muted)]">
                    {member.signature}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <WavyDivider className="my-14" />

          {/* Dual-Heritage Cultural Glossary */}
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[var(--lavender-deep)] uppercase">
                TWO HISTORIES · ONE LUNCHBOX
              </p>
              <h2 className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-[var(--ink)]">
                Kitchen Lexicon
              </h2>
            </div>

            <div className="grid grid-cols-1 border-t border-l border-[var(--rule)] sm:grid-cols-2 lg:col-span-8">
              {CULTURAL_GLOSSARY.map((item) => (
                <div
                  key={item.term}
                  className="border-r border-b border-[var(--rule)] bg-white p-5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-base font-semibold text-[var(--ink)]">
                      {item.term}{" "}
                      {item.native && (
                        <span className="font-story font-normal text-[var(--lavender-deep)]">
                          {item.native}
                        </span>
                      )}
                    </span>
                    <span
                      className={`px-2 py-0.5 font-mono text-[10px] uppercase ${
                        item.heritage === "Taiwanese"
                          ? "bg-[var(--matcha-note)] text-[var(--matcha-ink)]"
                          : "bg-[var(--lavender-note)] text-[var(--lavender-ink)]"
                      }`}
                    >
                      {item.heritage}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-[var(--muted)]">
                    /{item.pronunciation}/
                  </p>
                  <p className="font-story mt-2 text-base leading-relaxed text-[var(--ink)]/85">
                    {item.meaning}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 03 / Introduction & Acknowledgements Facing-Page Spread */}
      <section
        id="story"
        className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20"
      >
        <div className="grid items-start gap-12 lg:grid-cols-12">
          {/* Facing B&W Portrait Plate */}
          <figure className="lg:col-span-5 lg:sticky lg:top-20">
            <div className="border border-[var(--rule)] bg-[var(--sugar-cloud)] p-2.5">
              <div className="relative aspect-[3/4] overflow-hidden">
                <Image
                  src="/images/proofs/mom-margot-bw.jpg"
                  alt="Black and white candid of Christine and Margot decorating cookies together in the kitchen"
                  fill
                  sizes="(max-width: 1024px) 90vw, 480px"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-2.5 flex items-center justify-between font-mono text-[10px] tracking-[0.12em] text-[var(--muted)] uppercase">
                <span>FIG. 03 · CHRISTINE &amp; MARGOT</span>
                <span>MEGAN JO</span>
              </figcaption>
            </div>
          </figure>

          {/* Editorial Spine */}
          <article className="lg:col-span-7">
            {cookbook.dedicationNote && (
              <div className="mb-10 grid items-center gap-6 border border-[var(--rule)] bg-[var(--sugar-cloud)] p-5 sm:grid-cols-12">
                <div className="sm:col-span-4">
                  <div className="relative aspect-square overflow-hidden border border-[var(--lavender)]/60">
                    <Image
                      src="/images/cookbook/dedication.jpg"
                      alt="Little finger drawing a heart in flour on the kitchen counter"
                      fill
                      sizes="180px"
                      className="object-cover"
                    />
                  </div>
                </div>
                <div className="sm:col-span-8">
                  <p className="font-mono text-[10px] tracking-[0.14em] text-[var(--rose-ink)] uppercase">
                    DEDICATION
                  </p>
                  <p className="font-story mt-2 text-2xl italic leading-snug text-[var(--ink)]">
                    “{cookbook.dedicationNote}”
                  </p>
                </div>
              </div>
            )}

            <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[var(--rose-ink)] uppercase">
              03 / INTRODUCTION
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-[var(--ink)] sm:text-4xl">
              From First Whisks to Five Years Old
            </h2>
            <div className="font-story mt-7 max-w-[62ch] space-y-5 text-lg leading-8 text-[var(--ink)]/90 sm:text-[1.2rem]">
              {cookbook.introduction.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <WavyDivider className="my-12" />

            <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[var(--lavender-deep)] uppercase">
              04 / ACKNOWLEDGEMENTS
            </p>
            <div className="font-story mt-5 max-w-[62ch] space-y-4 text-base leading-8 text-[var(--ink)]/85 sm:text-lg">
              {cookbook.acknowledgements.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </article>
        </div>
      </section>

      {/* Swiss Colophon Footer */}
      <footer className="border-t border-[var(--rule)] bg-[var(--sugar-cloud)]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-4 px-5 py-8 sm:flex-row sm:items-center sm:px-8 lg:px-12">
          <p className="font-story text-base italic text-[var(--ink)]/85">
            {cookbook.dedication}
          </p>
          <p className="font-mono text-[11px] tracking-[0.14em] text-[var(--muted)] uppercase">
            BATTER TOGETHER · ED. 001 · CHRISTINE CHANG &amp; MARGOT MATEO
          </p>
        </div>
      </footer>
    </div>
  );
}

function RecipeLedgerRow({
  recipe,
  indexNo,
}: {
  recipe: Recipe;
  indexNo: string;
}) {
  const primaryTime =
    recipe.meta.totalTime || recipe.meta.cookTime || recipe.meta.prepTime;

  return (
    <Link
      href={`/recipes/${recipe.slug}`}
      className="group grid grid-cols-12 items-baseline gap-3 border-b border-[var(--rule)] py-4 transition hover:bg-[var(--sugar-cloud)] sm:px-3"
    >
      <span className="col-span-2 font-mono text-xs text-[var(--muted)] sm:col-span-1">
        {indexNo}
      </span>

      <div className="col-span-10 sm:col-span-7">
        <h4 className="text-base font-semibold tracking-[-0.01em] text-[var(--ink)] transition group-hover:text-[var(--rose-ink)]">
          {recipe.title}
        </h4>
        {recipe.story[0] && (
          <p className="font-story mt-1 line-clamp-1 text-base text-[var(--muted)]">
            {recipe.story[0]}
          </p>
        )}
        {recipe.voices.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {recipe.voices.map((v, i) => (
              <span
                key={`${v.speaker}-${i}`}
                className={`px-2 py-0.5 font-mono text-[10px] tracking-wide uppercase ${
                  v.speaker === "margot"
                    ? "bg-[var(--robin-egg)]/75 text-[var(--robin-ink)]"
                    : v.speaker === "laolao"
                      ? "bg-[var(--matcha-note)] text-[var(--matcha-ink)]"
                      : "bg-[var(--lavender-note)] text-[var(--lavender-ink)]"
                }`}
              >
                {v.label}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="col-span-10 col-start-3 flex items-center justify-between gap-3 sm:col-span-4 sm:col-start-auto sm:justify-end">
        {recipe.photos && recipe.photos[0] && (
          <div className="relative hidden h-11 w-11 shrink-0 overflow-hidden border border-[var(--rule)] sm:block">
            <Image
              src={recipe.photos[0]}
              alt={recipe.title}
              fill
              sizes="44px"
              className="object-cover transition duration-300 group-hover:scale-105"
            />
          </div>
        )}
        <div className="text-left sm:text-right">
          <span className="block font-mono text-[10px] tracking-[0.08em] text-[var(--lavender-deep)] uppercase">
            {kidLevelLabel(recipe.funMeta.kidLevel)}
          </span>
          {primaryTime && (
            <span className="tabular-nums block font-mono text-[11px] text-[var(--muted)]">
              {primaryTime}
            </span>
          )}
        </div>
        <span className="font-mono text-sm text-[var(--muted)] transition group-hover:translate-x-1 group-hover:text-[var(--rose-ink)]">
          →
        </span>
      </div>
    </Link>
  );
}
