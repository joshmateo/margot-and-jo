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
import {
  BotanicalSprigSvg,
  RoseCakeSvg,
  ScallopedMedallion,
  WavyDivider,
} from "./motifs";

export function CookbookHome({ cookbook }: { cookbook: CookbookData }) {
  const router = useRouter();
  const [heritageFilter, setHeritageFilter] = useState<HeritageTag | "all">("all");
  const [kidFilter, setKidFilter] = useState<KidLevel | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");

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
      {/* Hardcover Proof Hero — Powder Blue Gingham + Scalloped Medallion + Family Photo */}
      <section className="gingham-blue border-b border-[var(--lavender)]/40">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-12">
          {/* Front Cover Medallion */}
          <div className="lg:col-span-7">
            <ScallopedMedallion showBow className="max-w-xl">
              <div className="flex justify-center">
                <RoseCakeSvg className="h-12 w-12" />
              </div>

              <h1 className="font-display mt-3 text-4xl leading-tight tracking-wider text-[var(--ink)] sm:text-5xl">
                BATTER
                <br />
                TOGETHER
              </h1>

              <p className="mt-3 text-base font-bold leading-snug text-[var(--lavender-deep)] sm:text-lg">
                From First Whisks to Five Years Old:
                <br />
                Growing Up in the Kitchen
              </p>

              <div className="my-4 flex justify-center">
                <BotanicalSprigSvg className="h-5 w-28" />
              </div>

              <p className="text-xs font-bold tracking-[0.18em] text-[var(--rose-ink)] uppercase sm:text-sm">
                Christine Chang and Margot Mateo
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <a
                  href="#chapters"
                  className="rounded-full bg-[var(--rose-ink)] px-6 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#9E3958] active:scale-[0.99]"
                >
                  Open Contents
                </a>
                <button
                  type="button"
                  onClick={handleSurpriseMe}
                  className="rounded-full border-2 border-[var(--lavender)] bg-white px-5 py-2.5 text-sm font-bold text-[var(--lavender-deep)] transition hover:bg-[var(--lavender-note)] active:scale-[0.99]"
                >
                  Surprise Us!
                </button>
              </div>
            </ScallopedMedallion>
          </div>

          {/* Back Cover Family Portrait (Megan Jo) */}
          <div className="lg:col-span-5">
            <div className="mx-auto max-w-sm rounded-2xl border-[4px] border-[var(--lavender)] bg-white p-2 shadow-xl shadow-[#6C618E]/12">
              <div className="relative aspect-[3/4] overflow-hidden rounded-xl">
                <Image
                  src="/images/proofs/family-kitchen-color.jpg"
                  alt="Josh holding Baby Jo, Margot raising her hands joyfully, and Christine smiling by their pastel blue stand mixer"
                  fill
                  priority
                  sizes="(max-width: 1024px) 90vw, 380px"
                  className="object-cover"
                />
              </div>
              <div className="mt-2.5 px-2 pb-1 text-center">
                <p className="font-hand text-xl text-[var(--rose-ink)]">
                  “Margot, mix!”
                </p>
                <p className="text-[11px] font-semibold tracking-wider text-[var(--muted)] uppercase">
                  7 Chapters · 32 Recipes · Photography by Megan Jo
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive "What Should We Bake?" Picker */}
      <section id="picker" className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="rounded-3xl border border-[var(--lavender)]/45 bg-[var(--sugar-cloud)] p-6 sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-hand text-2xl text-[var(--rose-ink)]">
                What are we baking today?
              </p>
              <h2 className="font-display mt-0.5 text-2xl tracking-wide text-[var(--ink)] sm:text-3xl">
                FIND A RECIPE
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search berries, dumplings, challah..."
                className="w-full rounded-full border border-[var(--lavender)] bg-white px-4 py-2 text-sm font-medium text-[var(--ink)] placeholder:text-[var(--muted)]/70 focus:border-[var(--rose-ink)] focus:outline-none sm:w-64"
              />
              <button
                type="button"
                onClick={handleSurpriseMe}
                className="rounded-full bg-[var(--robin-egg)] px-4 py-2 text-xs font-bold text-[var(--robin-ink)] transition hover:brightness-95"
              >
                Pick for Us
              </button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-bold tracking-wider text-[var(--lavender-deep)] uppercase">
              Roots:
            </span>
            {(["all", "taiwanese", "jewish", "family"] as const).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setHeritageFilter(tag)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  heritageFilter === tag
                    ? "bg-[var(--lavender-deep)] text-white"
                    : "border border-[var(--lavender)]/50 bg-white text-[var(--muted)] hover:text-[var(--ink)]"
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

            <span className="ml-2 mr-1 text-xs font-bold tracking-wider text-[var(--lavender-deep)] uppercase">
              Kid Level:
            </span>
            {(["all", "toddler-helper", "little-chef", "family-project"] as const).map(
              (lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setKidFilter(lvl)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    kidFilter === lvl
                      ? "bg-[var(--rose-ink)] text-white"
                      : "border border-[var(--lavender)]/50 bg-white text-[var(--muted)] hover:text-[var(--ink)]"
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
              <p className="text-xs font-bold text-[var(--lavender-deep)]">
                Showing {filteredRecipes.length} of {cookbook.recipes.length}{" "}
                recipes
              </p>
              <div className="mt-3 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredRecipes.map((recipe) => (
                  <RecipeCard key={recipe.slug} recipe={recipe} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Editorial Table of Contents & All 7 Chapters */}
      <section id="chapters" className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
        <div className="text-center">
          <h2 className="font-display text-3xl tracking-widest text-[var(--rose)] sm:text-4xl">
            CONTENTS
          </h2>
          <p className="font-story mt-2 text-base italic text-[var(--muted)]">
            Seven chapters of family recipes, alternating Blush Pink &amp; Powder
            Blue gingham just like the hardcover book.
          </p>
        </div>

        <WavyDivider className="my-8" />

        <div className="space-y-16">
          {cookbook.chapters.map((chapter) => {
            const chapterRecipes = cookbook.recipes.filter(
              (r) => r.chapterId === chapter.id,
            );
            const isPinkGingham = chapter.number % 2 === 1;

            return (
              <div key={chapter.id} id={chapter.id} className="scroll-mt-24">
                {/* Print-Proof Chapter Opener Banner */}
                <div
                  className={`${
                    isPinkGingham ? "gingham-pink" : "gingham-blue"
                  } rounded-3xl border border-[var(--lavender)]/45 p-6 sm:p-8`}
                >
                  <div className="grid items-center gap-6 lg:grid-cols-12">
                    <div
                      className={
                        chapter.number === 2 ? "lg:col-span-8" : "lg:col-span-12"
                      }
                    >
                      <div className="mx-auto max-w-2xl rounded-[2rem] border-2 border-[var(--lavender)] bg-[var(--blush)] p-2">
                        <div className="rounded-[1.55rem] border-2 border-dotted border-[var(--lavender)] px-6 py-5 text-center">
                          <p className="text-xs font-bold tracking-[0.18em] text-[var(--lavender-deep)] uppercase">
                            Chapter {chapter.number} · {chapter.recipeCount} Recipes
                          </p>
                          <h3 className="font-display mt-1.5 text-2xl tracking-wide text-[var(--ink)] sm:text-3xl">
                            {chapter.title.toUpperCase()}
                          </h3>
                          <p className="font-story mt-1.5 text-sm italic text-[var(--muted)] sm:text-base">
                            {chapter.subtitle}
                          </p>
                        </div>
                      </div>
                    </div>

                    {chapter.number === 2 && (
                      <div className="lg:col-span-4">
                        <div className="mx-auto max-w-[210px] overflow-hidden rounded-2xl border-[3px] border-[var(--lavender)] bg-white p-1.5 shadow-md">
                          <div className="relative aspect-[3/4] overflow-hidden rounded-xl">
                            <Image
                              src="/images/proofs/margot-sprinkles-cake.jpg"
                              alt="Margot sprinkling colorful confetti onto a two-tier chocolate cake"
                              fill
                              sizes="210px"
                              className="object-cover"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Recipe Cards */}
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {chapterRecipes.map((recipe) => (
                    <RecipeCard key={recipe.slug} recipe={recipe} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Meet the Kitchen Crew */}
      <section className="mt-16 border-y border-[var(--lavender)]/35 bg-[var(--sugar-cloud)]">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
          <div className="text-center">
            <p className="font-hand text-2xl text-[var(--rose-ink)]">
              The Voices Inside This Book
            </p>
            <h2 className="font-display mt-1 text-2xl tracking-wider text-[var(--ink)] sm:text-3xl">
              MEET THE KITCHEN CREW
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {KITCHEN_CREW.map((member) => (
              <div
                key={member.id}
                className="rounded-2xl border border-[var(--lavender)]/45 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className="inline-block rounded-full bg-[var(--blush)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--rose-ink)]">
                  {member.role}
                </span>
                <h3 className="mt-2 text-lg font-bold text-[var(--lavender-deep)]">
                  {member.name}
                </h3>
                <p className="font-story mt-1.5 text-base leading-relaxed text-[var(--ink)]/85">
                  {member.signature}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dual-Heritage Cultural Glossary */}
      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="text-center">
          <p className="text-xs font-bold tracking-[0.18em] text-[var(--lavender-deep)] uppercase">
            Two Family Histories in One Lunchbox
          </p>
          <h2 className="font-display mt-1 text-2xl tracking-wider text-[var(--ink)] sm:text-3xl">
            KITCHEN WORDS WE LOVE
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CULTURAL_GLOSSARY.map((item) => (
            <div
              key={item.term}
              className="rounded-2xl border border-[var(--lavender)]/45 bg-white p-5"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-lg font-bold text-[var(--ink)]">
                  {item.term}{" "}
                  {item.native && (
                    <span className="font-story text-base font-normal text-[var(--lavender-deep)]">
                      {item.native}
                    </span>
                  )}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    item.heritage === "Taiwanese"
                      ? "bg-[var(--matcha-note)] text-[var(--matcha-ink)]"
                      : "bg-[var(--lavender-note)] text-[var(--lavender-ink)]"
                  }`}
                >
                  {item.heritage}
                </span>
              </div>
              <p className="mt-1 text-xs italic text-[var(--muted)]">
                pronounced “{item.pronunciation}”
              </p>
              <p className="font-story mt-2.5 text-base leading-relaxed text-[var(--ink)]/85">
                {item.meaning}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Full Introduction (Facing B&W Candid Photo) & Acknowledgements */}
      <section id="story" className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        <article className="rounded-[2rem] border border-[var(--lavender)]/45 bg-white p-7 shadow-sm sm:p-12">
          <div className="grid items-start gap-10 lg:grid-cols-12">
            {/* Facing Black & White Photo (Page 8 of Proof) */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border-[3px] border-[var(--lavender)]/70 bg-[var(--sugar-cloud)] p-2">
                <div className="relative aspect-[3/4] overflow-hidden rounded-xl">
                  <Image
                    src="/images/proofs/mom-margot-bw.jpg"
                    alt="Black and white candid of Christine and Margot decorating cookies together in the kitchen"
                    fill
                    sizes="(max-width: 1024px) 90vw, 360px"
                    className="object-cover"
                  />
                </div>
              </div>
              <p className="mt-3 text-center text-xs font-semibold tracking-wider text-[var(--lavender-deep)] uppercase">
                Christine &amp; Margot · Growing Up in the Kitchen
              </p>
            </div>

            {/* Introduction Essay */}
            <div className="lg:col-span-7">
              <h2 className="font-display text-center text-3xl tracking-widest text-[var(--rose)] lg:text-left">
                INTRODUCTION
              </h2>
              <div className="font-story mt-6 space-y-4 text-lg leading-8 text-[var(--ink)]/92">
                {cookbook.introduction.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </div>
          </div>

          <WavyDivider className="my-12" />

          <h3 className="font-display text-center text-2xl tracking-widest text-[var(--rose)] sm:text-3xl">
            ACKNOWLEDGEMENTS
          </h3>
          <div className="font-story mx-auto mt-6 max-w-3xl space-y-4 text-base leading-8 text-[var(--ink)]/88 sm:text-lg">
            {cookbook.acknowledgements.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </article>
      </section>

      <footer className="mt-10 border-t border-[var(--lavender)]/35 bg-[var(--sugar-cloud)] py-10 text-center text-xs text-[var(--muted)]">
        <div className="mb-3 flex justify-center">
          <BotanicalSprigSvg className="h-4 w-24" />
        </div>
        <p className="font-story text-base italic text-[var(--ink)]/85">
          {cookbook.dedication}
        </p>
        <p className="mt-2 font-semibold tracking-[0.16em] text-[var(--lavender-deep)] uppercase">
          Batter Together · Christine Chang &amp; Margot Mateo
        </p>
      </footer>
    </div>
  );
}

function RecipeCard({ recipe }: { recipe: Recipe }) {
  const primaryTime =
    recipe.meta.totalTime || recipe.meta.cookTime || recipe.meta.prepTime;

  return (
    <Link
      href={`/recipes/${recipe.slug}`}
      className="group flex flex-col justify-between rounded-2xl border border-[var(--lavender)]/45 bg-white p-5 transition hover:-translate-y-0.5 hover:border-[var(--rose)] hover:shadow-lg hover:shadow-[#B8B0CD]/20"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-[var(--blush)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--rose-ink)]">
            {kidLevelLabel(recipe.funMeta.kidLevel)}
          </span>
          {primaryTime && (
            <span className="tabular-nums text-xs font-semibold text-[var(--muted)]">
              {primaryTime}
            </span>
          )}
        </div>

        <h4 className="mt-3 text-base font-bold tracking-wide text-[var(--lavender-deep)] uppercase transition group-hover:text-[var(--rose-ink)]">
          {recipe.title}
        </h4>

        {recipe.story[0] && (
          <p className="font-story mt-2 line-clamp-3 text-base leading-relaxed text-[var(--ink)]/80">
            {recipe.story[0]}
          </p>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--lavender)]/25 pt-3">
        <div className="flex flex-wrap gap-1.5">
          {recipe.voices.map((v, i) => (
            <span
              key={`${v.speaker}-${i}`}
              className={`font-hand rounded-full px-2.5 py-0.5 text-sm leading-none ${
                v.speaker === "margot"
                  ? "bg-[var(--robin-egg)]/65 text-[var(--robin-ink)]"
                  : v.speaker === "laolao"
                    ? "bg-[var(--matcha-note)] text-[var(--matcha-ink)]"
                    : "bg-[var(--lavender-note)] text-[var(--lavender-ink)]"
              }`}
            >
              {v.label}
            </span>
          ))}
        </div>
        <span className="text-xs font-bold text-[var(--lavender-deep)] transition group-hover:translate-x-0.5 group-hover:text-[var(--rose-ink)]">
          Open →
        </span>
      </div>
    </Link>
  );
}
