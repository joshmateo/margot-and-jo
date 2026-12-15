"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type {
  ChapterAccent,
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
import { HeartDoodle, KitchenDoodle } from "./doodles";

const ACCENT_STYLES: Record<
  ChapterAccent,
  { badge: string; border: string; icon: string; ring: string }
> = {
  honey: {
    badge: "bg-[#D99432]/15 text-[#9A6314]",
    border: "border-[#D99432]/30",
    icon: "text-[#C57F1E] bg-[#D99432]/14",
    ring: "hover:border-[#D99432]/60",
  },
  raspberry: {
    badge: "bg-[#C84B4B]/14 text-[#9F3232]",
    border: "border-[#C84B4B]/30",
    icon: "text-[#C84B4B] bg-[#C84B4B]/12",
    ring: "hover:border-[#C84B4B]/60",
  },
  sage: {
    badge: "bg-[#4E6E58]/15 text-[#365240]",
    border: "border-[#4E6E58]/30",
    icon: "text-[#4E6E58] bg-[#4E6E58]/14",
    ring: "hover:border-[#4E6E58]/60",
  },
  cobalt: {
    badge: "bg-[#3B5B8A]/14 text-[#2B466E]",
    border: "border-[#3B5B8A]/30",
    icon: "text-[#3B5B8A] bg-[#3B5B8A]/12",
    ring: "hover:border-[#3B5B8A]/60",
  },
  espresso: {
    badge: "bg-[#261E1A]/10 text-[#4A3B33]",
    border: "border-[#261E1A]/20",
    icon: "text-[#4A3B33] bg-[#261E1A]/10",
    ring: "hover:border-[#261E1A]/40",
  },
};

export function CookbookHome({ cookbook }: { cookbook: CookbookData }) {
  const router = useRouter();
  const [heritageFilter, setHeritageFilter] = useState<HeritageTag | "all">("all");
  const [kidFilter, setKidFilter] = useState<KidLevel | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeGlossary, setActiveGlossary] = useState<string | null>(null);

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
    <div className="paper-grain">
      {/* Cover Hero */}
      <section className="relative overflow-hidden border-b border-[var(--ink)]/10">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D99432]/35 bg-[#D99432]/12 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#8C5A10]">
              <HeartDoodle className="h-3.5 w-3.5 text-[var(--raspberry)]" />
              7 Chapters · 32 Family Recipes · Taiwanese &amp; Jewish Roots
            </div>

            <h1 className="font-display mt-5 text-5xl font-semibold leading-[1.04] tracking-tight text-[var(--ink)] sm:text-6xl lg:text-7xl">
              {cookbook.title}
            </h1>

            <p className="font-story mt-4 text-xl italic text-[var(--walnut)] sm:text-2xl">
              {cookbook.subtitle}
            </p>

            <p className="font-story mt-6 max-w-xl text-base leading-relaxed text-[var(--ink)]/85 sm:text-lg">
              Before Margot could form a full sentence, she climbed into her
              toddler tower and shouted,{" "}
              <span className="font-semibold text-[var(--raspberry)]">
                “Margot, mix!”
              </span>{" "}
              This is our family’s living kitchen scrapbook—blending LaoLao’s
              Taiwanese dumplings, Bubbee’s secret-ingredient L-O-V-E, and five
              years of flour-dusted memories now passed down to Baby Jo.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#chapters"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--raspberry)] px-6 py-3 text-sm font-semibold text-[#FAF6EE] shadow-sm transition hover:bg-[#B23E3E] active:scale-[0.99]"
              >
                Open the Cookbook
              </a>
              <button
                type="button"
                onClick={handleSurpriseMe}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--ink)]/15 bg-[var(--butter)] px-5 py-3 text-sm font-semibold text-[var(--ink)] transition hover:bg-[var(--butter-strong)] active:scale-[0.99]"
              >
                <KitchenDoodle kind="whisk" className="h-4 w-4 text-[var(--honey)]" />
                Surprise Us!
              </button>
              <a
                href="#story"
                className="rounded-full px-4 py-3 text-sm font-medium text-[var(--walnut)] underline decoration-[var(--ink)]/25 underline-offset-4 transition hover:text-[var(--ink)]"
              >
                Read Mom’s Introduction
              </a>
            </div>
          </div>

          {/* Tactile Scrapbook Preview Card */}
          <div className="lg:col-span-5">
            <div className="relative rounded-[2rem] border border-[var(--ink)]/12 bg-[var(--butter)] p-6 shadow-xl shadow-[#261E1A]/5 sm:p-8">
              <div className="flex items-center justify-between border-b border-[var(--ink)]/10 pb-4">
                <span className="font-hand text-2xl text-[var(--raspberry)]">
                  Margot’s Kitchen Rules
                </span>
                <KitchenDoodle kind="dumpling" className="h-9 w-9 text-[var(--sage)]" />
              </div>

              <ul className="mt-5 space-y-3.5 text-sm">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C84B4B]/15 text-xs font-bold text-[var(--raspberry)]">
                    1
                  </span>
                  <span className="font-story text-[var(--ink)]/90">
                    <strong>Never add cinnamon without Margot.</strong>{" "}
                    <span className="text-[var(--walnut)]">(She will remember.)</span>
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#4E6E58]/15 text-xs font-bold text-[var(--sage)]">
                    2
                  </span>
                  <span className="font-story text-[var(--ink)]/90">
                    <strong>LaoLao’s Golden Rule:</strong> Do not open the baozi
                    steamer lid for 13 minutes!
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3B5B8A]/15 text-xs font-bold text-[var(--cobalt)]">
                    3
                  </span>
                  <span className="font-story text-[var(--ink)]/90">
                    <strong>Bubbee’s Wisdom:</strong> Bake by how it looks, not
                    just the timer—and always add L-O-V-E.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#D99432]/20 text-xs font-bold text-[#9A6314]">
                    4
                  </span>
                  <span className="font-story text-[var(--ink)]/90">
                    <strong>Frankie is on floor duty.</strong> Daddy wears the
                    pink dish gloves.
                  </span>
                </li>
              </ul>

              <div className="mt-6 rounded-2xl bg-[var(--paper)] p-4 border border-[var(--ink)]/8">
                <p className="font-hand text-lg leading-snug text-[var(--ink)]">
                  “Daddy always eats two muffins out of the oven when he is not
                  supposed to.”
                </p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[var(--walnut)]">
                  — Margot’s Note, Chapter 1
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Meet the Kitchen Crew */}
      <section className="border-b border-[var(--ink)]/10 bg-[var(--butter)]/45">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--walnut)]">
                The Voices Inside This Book
              </p>
              <h2 className="font-display mt-1 text-2xl font-semibold sm:text-3xl">
                Meet the Kitchen Crew
              </h2>
            </div>
            <p className="font-story text-sm italic text-[var(--walnut)]">
              Look for Margot’s, LaoLao’s, and Bubbee’s handwritten notes inside
              the recipes.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {KITCHEN_CREW.map((member) => {
              const tone = ACCENT_STYLES[member.accent];
              return (
                <div
                  key={member.id}
                  className="rounded-2xl border border-[var(--ink)]/10 bg-[var(--paper)] p-4 transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${tone.badge}`}
                  >
                    {member.role}
                  </span>
                  <h3 className="font-display mt-2 text-lg font-semibold text-[var(--ink)]">
                    {member.name}
                  </h3>
                  <p className="font-story mt-1 text-sm leading-relaxed text-[var(--walnut)]">
                    {member.signature}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive "What Should We Bake?" Picker */}
      <section id="picker" className="border-b border-[var(--ink)]/10">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
          <div className="rounded-3xl border border-[var(--ink)]/10 bg-[var(--butter)]/75 p-6 sm:p-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="font-hand text-xl text-[var(--raspberry)]">
                  What are we making today?
                </p>
                <h2 className="font-display text-2xl font-semibold sm:text-3xl">
                  Find a Recipe Together
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search berries, dumplings, challah..."
                  className="w-full rounded-full border border-[var(--ink)]/15 bg-[var(--paper)] px-4 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--walnut)]/70 focus:border-[var(--raspberry)] focus:outline-none sm:w-64"
                />
                <button
                  type="button"
                  onClick={handleSurpriseMe}
                  className="rounded-full bg-[var(--ink)] px-4 py-2 text-xs font-semibold text-[var(--paper)] transition hover:bg-[var(--raspberry)]"
                >
                  Pick for Us
                </button>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-[var(--walnut)]">
                Heritage:
              </span>
              {(["all", "taiwanese", "jewish", "family"] as const).map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setHeritageFilter(tag)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    heritageFilter === tag
                      ? "bg-[var(--ink)] text-[var(--paper)]"
                      : "bg-[var(--paper)] text-[var(--walnut)] hover:text-[var(--ink)]"
                  }`}
                >
                  {tag === "all"
                    ? "All Roots"
                    : tag === "taiwanese"
                      ? "Taiwanese"
                      : tag === "jewish"
                        ? "Jewish"
                        : "Family Classics"}
                </button>
              ))}

              <span className="ml-2 mr-1 text-xs font-semibold uppercase tracking-wider text-[var(--walnut)]">
                Kid Level:
              </span>
              {(["all", "toddler-helper", "little-chef", "family-project"] as const).map(
                (lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setKidFilter(lvl)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      kidFilter === lvl
                        ? "bg-[var(--raspberry)] text-[var(--paper)]"
                        : "bg-[var(--paper)] text-[var(--walnut)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {lvl === "all" ? "Any Age" : kidLevelLabel(lvl)}
                  </button>
                ),
              )}
            </div>

            {(heritageFilter !== "all" ||
              kidFilter !== "all" ||
              searchQuery.trim().length > 0) && (
              <div className="mt-6">
                <p className="text-xs font-semibold text-[var(--walnut)]">
                  Showing {filteredRecipes.length} of {cookbook.recipes.length}{" "}
                  recipes
                </p>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredRecipes.map((recipe) => (
                    <RecipeCard key={recipe.slug} recipe={recipe} accent="honey" />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* All 7 Chapters */}
      <section id="chapters" className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="space-y-16">
          {cookbook.chapters.map((chapter) => {
            const chapterRecipes = cookbook.recipes.filter(
              (r) => r.chapterId === chapter.id,
            );
            const tone = ACCENT_STYLES[chapter.accent];

            return (
              <div key={chapter.id} id={chapter.id} className="scroll-mt-24">
                <div className="flex flex-col gap-4 border-b border-[var(--ink)]/12 pb-5 sm:flex-row sm:items-end sm:justify-between">
                  <div className="flex items-start gap-4">
                    <span
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${tone.icon}`}
                    >
                      <KitchenDoodle kind={chapter.doodle} className="h-7 w-7" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--walnut)]">
                        Chapter {chapter.number} · {chapter.recipeCount} Recipes
                      </p>
                      <h2 className="font-display mt-0.5 text-2xl font-semibold text-[var(--ink)] sm:text-3xl">
                        {chapter.title}
                      </h2>
                      <p className="font-story mt-1 text-sm italic text-[var(--walnut)] sm:text-base">
                        {chapter.subtitle}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {chapterRecipes.map((recipe) => (
                    <RecipeCard
                      key={recipe.slug}
                      recipe={recipe}
                      accent={chapter.accent}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Dual-Heritage Cultural Glossary */}
      <section className="border-y border-[var(--ink)]/10 bg-[var(--butter)]/55">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--walnut)]">
            Two Family Histories in One Lunchbox
          </p>
          <h2 className="font-display mt-1 text-2xl font-semibold sm:text-3xl">
            Kitchen Words We Love
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {CULTURAL_GLOSSARY.map((item) => {
              const isOpen = activeGlossary === item.term;
              return (
                <button
                  key={item.term}
                  type="button"
                  onClick={() =>
                    setActiveGlossary(isOpen ? null : item.term)
                  }
                  className="rounded-2xl border border-[var(--ink)]/10 bg-[var(--paper)] p-5 text-left transition hover:border-[var(--ink)]/25"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-xl font-semibold text-[var(--ink)]">
                      {item.term}{" "}
                      {item.native && (
                        <span className="font-story text-base font-normal text-[var(--walnut)]">
                          {item.native}
                        </span>
                      )}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        item.heritage === "Taiwanese"
                          ? "bg-[#4E6E58]/15 text-[#365240]"
                          : "bg-[#3B5B8A]/14 text-[#2B466E]"
                      }`}
                    >
                      {item.heritage}
                    </span>
                  </div>
                  <p className="mt-1 text-xs italic text-[var(--walnut)]">
                    pronounced “{item.pronunciation}”
                  </p>
                  <p className="font-story mt-2.5 text-sm leading-relaxed text-[var(--ink)]/85">
                    {item.meaning}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Full Introduction & Acknowledgements */}
      <section id="story" className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
        <article className="rounded-[2rem] border border-[var(--ink)]/10 bg-[var(--paper)] p-7 shadow-sm sm:p-12">
          <p className="font-hand text-2xl text-[var(--raspberry)]">
            Introduction
          </p>
          <h2 className="font-display mt-1 text-3xl font-semibold text-[var(--ink)] sm:text-4xl">
            From First Whisks to Five Years Old
          </h2>
          <div className="font-story mt-6 space-y-5 text-base leading-8 text-[var(--ink)]/90 sm:text-lg">
            {cookbook.introduction.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          <hr className="my-12 border-[var(--ink)]/12" />

          <p className="font-hand text-2xl text-[var(--cobalt)]">
            Acknowledgements
          </p>
          <h3 className="font-display mt-1 text-2xl font-semibold text-[var(--ink)]">
            With Love &amp; Gratitude
          </h3>
          <div className="font-story mt-6 space-y-4 text-sm leading-7 text-[var(--ink)]/85 sm:text-base">
            {cookbook.acknowledgements.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </article>
      </section>

      <footer className="border-t border-[var(--ink)]/10 py-10 text-center text-xs text-[var(--walnut)]">
        <p className="font-story italic text-sm text-[var(--ink)]/80">
          {cookbook.dedication}
        </p>
        <p className="mt-2">
          Batter Together · Margot &amp; Jo Digital Cookbook
        </p>
      </footer>
    </div>
  );
}

function RecipeCard({
  recipe,
  accent,
}: {
  recipe: Recipe;
  accent: ChapterAccent;
}) {
  const tone = ACCENT_STYLES[accent];
  const primaryTime =
    recipe.meta.totalTime || recipe.meta.cookTime || recipe.meta.prepTime;

  return (
    <Link
      href={`/recipes/${recipe.slug}`}
      className={`group flex flex-col justify-between rounded-3xl border border-[var(--ink)]/10 bg-[var(--paper)] p-5 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#261E1A]/5 ${tone.ring}`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${tone.badge}`}
          >
            {kidLevelLabel(recipe.funMeta.kidLevel)}
          </span>
          {primaryTime && (
            <span className="tabular-nums text-xs text-[var(--walnut)]">
              {primaryTime}
            </span>
          )}
        </div>

        <h3 className="font-display mt-3 text-xl font-semibold leading-snug text-[var(--ink)] transition group-hover:text-[var(--raspberry)]">
          {recipe.title}
        </h3>

        {recipe.story[0] && (
          <p className="font-story mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--walnut)]">
            {recipe.story[0]}
          </p>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--ink)]/8 pt-3.5">
        <div className="flex flex-wrap gap-1.5">
          {recipe.voices.map((v, i) => (
            <span
              key={`${v.speaker}-${i}`}
              className={`font-hand rounded-full px-2.5 py-0.5 text-sm leading-none ${
                v.speaker === "margot"
                  ? "bg-[#C84B4B]/12 text-[#9F3232]"
                  : v.speaker === "laolao"
                    ? "bg-[#4E6E58]/14 text-[#365240]"
                    : "bg-[#3B5B8A]/12 text-[#2B466E]"
              }`}
            >
              {v.label}
            </span>
          ))}
        </div>
        <span className="text-xs font-semibold text-[var(--ink)]/70 transition group-hover:translate-x-0.5 group-hover:text-[var(--raspberry)]">
          Open →
        </span>
      </div>
    </Link>
  );
}
