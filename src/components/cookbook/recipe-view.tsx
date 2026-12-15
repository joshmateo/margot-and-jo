"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Chapter, Recipe } from "@/lib/cookbook/types";
import { formatScaledIngredient, kidLevelLabel } from "@/lib/cookbook";
import { HeartDoodle } from "./doodles";
import {
  BotanicalSprigSvg,
  RoseCakeSvg,
  ScallopedMetaCard,
  WavyDivider,
} from "./motifs";

interface ActiveTimer {
  id: string;
  label: string;
  totalSeconds: number;
  remainingSeconds: number;
  running: boolean;
  locked?: boolean;
  finished?: boolean;
}

interface KitchenMemory {
  id: string;
  date: string;
  note: string;
}

interface RecipeViewProps {
  recipe: Recipe;
  chapter?: Chapter;
  prevRecipe?: Recipe;
  nextRecipe?: Recipe;
}

function playChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.12, ctx.currentTime + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + idx * 0.16 + 0.45,
      );
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.16);
      osc.stop(ctx.currentTime + idx * 0.16 + 0.5);
    });
  } catch {
    // Audio unavailable or blocked by browser autoplay policy
  }
}

function formatClock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function RecipeView({
  recipe,
  prevRecipe,
  nextRecipe,
}: RecipeViewProps) {
  const [kitchenMode, setKitchenMode] = useState(false);
  const [darkKitchen, setDarkKitchen] = useState(true);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>(
    {},
  );
  const [checkedIngredients, setCheckedIngredients] = useState<
    Record<number, boolean>
  >({});
  const [scale, setScale] = useState<number>(1);
  const [preferMetric, setPreferMetric] = useState(false);
  const [timers, setTimers] = useState<ActiveTimer[]>([]);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [memories, setMemories] = useState<KitchenMemory[]>([]);
  const [memoryDraft, setMemoryDraft] = useState("");
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);

  const storageKey = `batter-together:memories:${recipe.slug}`;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        setMemories(JSON.parse(raw) as KitchenMemory[]);
      }
    } catch {
      // Ignore storage errors
    }
  }, [storageKey]);

  // Screen Wake Lock in Kitchen Mode
  useEffect(() => {
    let cancelled = false;

    async function requestWakeLock() {
      try {
        const nav = navigator as Navigator & {
          wakeLock?: {
            request: (type: "screen") => Promise<{ release: () => Promise<void> }>;
          };
        };
        if (kitchenMode && nav.wakeLock) {
          const sentinel = await nav.wakeLock.request("screen");
          if (!cancelled) {
            wakeLockRef.current = sentinel;
            setWakeLockActive(true);
          } else {
            await sentinel.release();
          }
        }
      } catch {
        setWakeLockActive(false);
      }
    }

    if (kitchenMode) {
      requestWakeLock();
    } else if (wakeLockRef.current) {
      wakeLockRef.current.release().catch(() => {});
      wakeLockRef.current = null;
      setWakeLockActive(false);
    }

    return () => {
      cancelled = true;
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
        wakeLockRef.current = null;
      }
    };
  }, [kitchenMode]);

  // Multi-timer ticker
  useEffect(() => {
    if (timers.length === 0) return;
    const interval = window.setInterval(() => {
      setTimers((prev) =>
        prev.map((t) => {
          if (!t.running || t.remainingSeconds <= 0) return t;
          const next = t.remainingSeconds - 1;
          if (next === 0) {
            playChime();
            return { ...t, remainingSeconds: 0, running: false, finished: true };
          }
          return { ...t, remainingSeconds: next };
        }),
      );
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timers.length]);

  const hasMetricIngredients = useMemo(
    () => recipe.ingredients.some((i) => typeof i.grams === "number"),
    [recipe.ingredients],
  );

  const groupedIngredients = useMemo(() => {
    const groups: Array<{
      title?: string;
      items: Array<{ index: number; item: Recipe["ingredients"][number] }>;
    }> = [];
    recipe.ingredients.forEach((ing, index) => {
      const last = groups[groups.length - 1];
      if (!last || last.title !== ing.group) {
        groups.push({ title: ing.group, items: [{ index, item: ing }] });
      } else {
        last.items.push({ index, item: ing });
      }
    });
    return groups;
  }, [recipe.ingredients]);

  function startTimer(minutes: number, label: string, locked?: boolean) {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setTimers((prev) => [
      ...prev,
      {
        id,
        label,
        totalSeconds: minutes * 60,
        remainingSeconds: minutes * 60,
        running: true,
        locked,
      },
    ]);
  }

  function toggleTimer(id: string) {
    setTimers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, running: !t.running } : t)),
    );
  }

  function addMinute(id: string) {
    setTimers((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              remainingSeconds: t.remainingSeconds + 60,
              totalSeconds: t.totalSeconds + 60,
              finished: false,
            }
          : t,
      ),
    );
  }

  function removeTimer(id: string) {
    setTimers((prev) => prev.filter((t) => t.id !== id));
  }

  function speakStep(text: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    if (speaking) {
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.96;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  function handleCompleteRecipe() {
    setCelebrating(true);
    playChime();
  }

  function saveMemory(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = memoryDraft.trim();
    if (!trimmed) return;
    const entry: KitchenMemory = {
      id: String(Date.now()),
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      note: trimmed,
    };
    const next = [entry, ...memories];
    setMemories(next);
    setMemoryDraft("");
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }

  // Kitchen Mode Fullscreen View
  if (kitchenMode) {
    const step = recipe.steps[activeStepIndex] || recipe.steps[0];
    const surface = darkKitchen
      ? "bg-[#1E1D22] text-[#FAF7F8]"
      : "bg-white text-[#231F20]";
    const cardSurface = darkKitchen
      ? "bg-white/6 border-[#B8B0CD]/25"
      : "bg-[#FDF8F8] border-[#B8B0CD]/55";
    const muted = darkKitchen ? "text-[#B8B0CD]" : "text-[#6C618E]";

    return (
      <div className={`min-h-screen transition-colors ${surface}`}>
        {/* Kitchen Mode Top Bar */}
        <div className="sticky top-0 z-30 border-b border-current/10 bg-inherit/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-5 py-3.5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  window.speechSynthesis?.cancel();
                  setSpeaking(false);
                  setKitchenMode(false);
                }}
                className="rounded-full border border-current/25 px-3.5 py-1.5 text-xs font-bold transition hover:bg-current/10"
              >
                ← Story Mode
              </button>
              <span className="text-sm font-bold tracking-wide uppercase sm:text-base">
                {recipe.title}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {wakeLockActive && (
                <span className="hidden items-center gap-1.5 rounded-full bg-[#A6D7DF]/20 px-3 py-1 text-xs font-bold text-[#A6D7DF] sm:inline-flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#A6D7DF]" />
                  Screen Awake
                </span>
              )}
              <button
                type="button"
                onClick={() => setDarkKitchen((d) => !d)}
                className="rounded-full border border-current/25 px-3 py-1.5 text-xs font-bold transition hover:bg-current/10"
              >
                {darkKitchen ? "Porcelain Light" : "Cast Iron Dark"}
              </button>
              <Link
                href="/home"
                className="rounded-full border border-current/25 px-3 py-1.5 text-xs font-bold transition hover:bg-current/10"
              >
                Home Lights
              </Link>
            </div>
          </div>

          <div className="h-1 w-full bg-current/10">
            <div
              className="h-full bg-[#F3B7BB] transition-all duration-300"
              style={{
                width: `${((activeStepIndex + 1) / Math.max(recipe.steps.length, 1)) * 100}%`,
              }}
            />
          </div>
        </div>

        {/* Active Step Focus */}
        <div className="mx-auto max-w-4xl px-5 py-8 sm:py-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className={`font-display text-sm tracking-widest uppercase ${muted}`}>
              Step {activeStepIndex + 1} of {recipe.steps.length}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {step?.kidJob && (
                <span className="rounded-full bg-[#A6D7DF] px-3.5 py-1 text-xs font-bold text-[#1C3D45]">
                  Margot’s Job: {step.kidJob}
                </span>
              )}
              {step?.adultSafety && (
                <span className="rounded-full bg-[#F3B7BB] px-3.5 py-1 text-xs font-bold text-[#6E1F34]">
                  Adult Heat / Oven Check
                </span>
              )}
            </div>
          </div>

          <div className={`mt-5 rounded-[2rem] border p-6 sm:p-10 ${cardSurface}`}>
            <p className="font-story text-2xl leading-relaxed sm:text-3xl sm:leading-[1.55]">
              {step?.text}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {step?.sensoryCue && (
                <div className="rounded-2xl border border-[#B8B0CD]/40 bg-[#E6E1F2]/20 px-4 py-2.5 text-sm">
                  <span className="font-hand mr-2 text-lg text-[#B8B0CD]">
                    Bubbee’s Look Cue:
                  </span>
                  <span className="font-semibold capitalize">
                    {step.sensoryCue}
                  </span>
                </div>
              )}

              {step?.timerMinutes && (
                <button
                  type="button"
                  onClick={() =>
                    startTimer(
                      step.timerMinutes!,
                      step.timerLabel || `Step ${activeStepIndex + 1}`,
                      step.lockTimer,
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-full bg-[#A6D7DF] px-5 py-2.5 text-sm font-bold text-[#1C3D45] shadow-sm transition hover:brightness-105 active:scale-95"
                >
                  {step.lockTimer ? "Start Locked Timer:" : "Start Timer:"}{" "}
                  {step.timerLabel || `${step.timerMinutes} min`}
                </button>
              )}

              <button
                type="button"
                onClick={() => step && speakStep(step.text)}
                className="rounded-full border border-current/25 px-4 py-2.5 text-sm font-bold transition hover:bg-current/10"
              >
                {speaking ? "Stop Reading" : "Read Step Aloud"}
              </button>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-4">
            <button
              type="button"
              disabled={activeStepIndex === 0}
              onClick={() => {
                window.speechSynthesis?.cancel();
                setSpeaking(false);
                setActiveStepIndex((i) => Math.max(0, i - 1));
              }}
              className="rounded-full border border-current/25 px-6 py-3.5 text-sm font-bold transition hover:bg-current/10 disabled:opacity-35"
            >
              ← Previous Step
            </button>

            {activeStepIndex < recipe.steps.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  window.speechSynthesis?.cancel();
                  setSpeaking(false);
                  setCompletedSteps((prev) => ({
                    ...prev,
                    [activeStepIndex]: true,
                  }));
                  setActiveStepIndex((i) => i + 1);
                }}
                className="rounded-full bg-[#E67E9D] px-7 py-3.5 text-sm font-bold text-white shadow-md transition hover:brightness-95 active:scale-95"
              >
                Done · Next Step →
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCompleteRecipe}
                className="rounded-full bg-[#A6D7DF] px-7 py-3.5 text-sm font-bold text-[#1C3D45] shadow-md transition hover:brightness-105 active:scale-95"
              >
                We Made It! Celebrate
              </button>
            )}
          </div>

          {celebrating && (
            <div className="mt-8 rounded-3xl border border-[#F3B7BB]/50 bg-[#FADFDF]/15 p-6 text-center">
              <p className="font-hand text-3xl text-[#F3B7BB]">
                Chef Margot &amp; Family Did It!
              </p>
              <p className="font-story mt-2 text-lg opacity-90">
                Secret ingredient L-O-V-E added. Jot down a quick kitchen memory
                back in Story Mode.
              </p>
            </div>
          )}

          {/* Quick Reference Ingredients Drawer */}
          <details className={`mt-10 rounded-3xl border p-5 ${cardSurface}`}>
            <summary className="cursor-pointer text-base font-bold tracking-wide uppercase">
              Ingredients Reference ({recipe.ingredients.length}) ·{" "}
              <span className="text-xs opacity-75">{scale}× Batch</span>
            </summary>
            <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {recipe.ingredients.map((ing, idx) => (
                <li key={idx}>
                  <label className="flex cursor-pointer items-start gap-2.5 text-sm font-medium">
                    <input
                      type="checkbox"
                      checked={Boolean(checkedIngredients[idx])}
                      onChange={() =>
                        setCheckedIngredients((prev) => ({
                          ...prev,
                          [idx]: !prev[idx],
                        }))
                      }
                      className="mt-1 h-4 w-4 accent-[#E67E9D]"
                    />
                    <span
                      className={
                        checkedIngredients[idx]
                          ? "line-through opacity-50"
                          : ""
                      }
                    >
                      {formatScaledIngredient(ing, scale, preferMetric)}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </details>
        </div>

        <TimerDock
          timers={timers}
          onToggle={toggleTimer}
          onAddMinute={addMinute}
          onRemove={removeTimer}
        />
      </div>
    );
  }

  // Story Mode — Authentic Print-Proof Page Layout (Matching text-p012.png & text-p016.png)
  const isPinkChapter = recipe.chapterNumber % 2 === 1;

  return (
    <div className="bg-[var(--porcelain)] pb-28">
      {/* Subtle Top Gingham Strip matching the Chapter Opener */}
      <div
        className={`${
          isPinkChapter ? "gingham-pink" : "gingham-blue"
        } border-b border-[var(--lavender)]/35`}
      >
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-2 rounded-full bg-white/90 px-3.5 py-1 text-xs font-bold tracking-wider text-[var(--lavender-deep)] uppercase backdrop-blur-xs">
            <Link href="/" className="hover:text-[var(--rose-ink)]">
              Contents
            </Link>
            <span>/</span>
            <Link
              href={`/#${recipe.chapterId}`}
              className="hover:text-[var(--rose-ink)]"
            >
              Ch. {recipe.chapterNumber}: {recipe.chapterTitle}
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setKitchenMode(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--rose-ink)] px-5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#9E3958] active:scale-[0.99] sm:text-sm"
          >
            <RoseCakeSvg className="h-4 w-4" />
            Enter Kitchen Mode
          </button>
        </div>
      </div>

      {/* Crisp Porcelain Book Page */}
      <article className="mx-auto max-w-4xl px-5 pt-10 sm:px-10 sm:pt-14">
        {/* ALL-CAPS Periwinkle Lavender Recipe Title */}
        <header>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[var(--blush)] px-3 py-0.5 text-xs font-bold text-[var(--rose-ink)]">
              {kidLevelLabel(recipe.funMeta.kidLevel)}
            </span>
            {recipe.funMeta.heritage.map((h) => (
              <span
                key={h}
                className="rounded-full border border-[var(--lavender)]/60 px-3 py-0.5 text-xs font-bold text-[var(--lavender-deep)]"
              >
                {h === "taiwanese"
                  ? "Taiwanese Roots"
                  : h === "jewish"
                    ? "Jewish Roots"
                    : "Family Classic"}
              </span>
            ))}
          </div>

          <h1 className="mt-4 text-3xl font-bold leading-tight tracking-[0.06em] text-[var(--lavender-deep)] uppercase sm:text-4xl">
            {recipe.title}
          </h1>
        </header>

        {/* Story Headnote in Classic Book Serif (EB Garamond / Minion Pro feel) */}
        <section className="font-story mt-6 space-y-4 text-lg leading-8 text-[var(--ink)]/92 sm:text-[1.2rem] sm:leading-[1.8]">
          {recipe.story.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </section>

        {/* Signature Full-Width Family Note Bands (Robin's-Egg Blue for Margot's Note!) */}
        {recipe.voices.length > 0 && (
          <section className="mt-7 space-y-3.5">
            {recipe.voices.map((voice, idx) => {
              const bandStyle =
                voice.speaker === "margot"
                  ? "bg-[var(--robin-egg)] text-[var(--robin-ink)]"
                  : voice.speaker === "laolao"
                    ? "bg-[var(--matcha-note)] text-[var(--matcha-ink)]"
                    : "bg-[var(--lavender-note)] text-[var(--lavender-ink)]";
              return (
                <div
                  key={`${voice.speaker}-${idx}`}
                  className={`rounded-md px-6 py-5 sm:px-7 ${bandStyle}`}
                >
                  <p className="font-hand-body text-lg leading-relaxed sm:text-[1.2rem]">
                    <span className="font-hand mr-1.5 text-2xl font-bold">
                      {voice.label}:
                    </span>{" "}
                    <span className="italic">{voice.text}</span>
                  </p>
                </div>
              );
            })}
          </section>
        )}

        {/* Featured Proof Photo for Chocolate Raspberry Cake */}
        {recipe.slug === "chocolate-raspberry-cake" && (
          <div className="mt-8 overflow-hidden rounded-2xl border-[3px] border-[var(--lavender)]/70 bg-[var(--sugar-cloud)] p-2">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
              <Image
                src="/images/proofs/margot-sprinkles-cake.jpg"
                alt="Margot decorating a two-tier chocolate cake with sprinkles"
                fill
                sizes="(max-width: 896px) 92vw, 800px"
                className="object-cover object-center"
              />
            </div>
          </div>
        )}

        {/* Lavender Wavy Hairline Divider */}
        <WavyDivider className="my-9" />

        {/* Two-Column Meta Card (Scalloped Blush Lattice) + Ingredients */}
        <section className="grid grid-cols-1 items-start gap-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <ScallopedMetaCard>
              <dl className="space-y-4 text-sm text-[var(--ink)]">
                {recipe.meta.prepTime && (
                  <div>
                    <dt className="font-bold">Prep time:</dt>
                    <dd className="tabular-nums mt-0.5 font-medium">
                      {recipe.meta.prepTime}
                    </dd>
                  </div>
                )}
                {recipe.meta.cookTime && (
                  <div>
                    <dt className="font-bold">Cook / Bake time:</dt>
                    <dd className="tabular-nums mt-0.5 font-medium">
                      {recipe.meta.cookTime}
                    </dd>
                  </div>
                )}
                {recipe.meta.totalTime && (
                  <div>
                    <dt className="font-bold">Total time:</dt>
                    <dd className="tabular-nums mt-0.5 font-medium">
                      {recipe.meta.totalTime}
                    </dd>
                  </div>
                )}
                {recipe.meta.yieldText && (
                  <div>
                    <dt className="font-bold">Yields:</dt>
                    <dd className="tabular-nums mt-0.5 font-medium">
                      {recipe.meta.yieldText}
                    </dd>
                  </div>
                )}
                {!recipe.meta.prepTime &&
                  !recipe.meta.cookTime &&
                  !recipe.meta.totalTime &&
                  !recipe.meta.yieldText && (
                    <div>
                      <dt className="font-bold">Kitchen Project:</dt>
                      <dd className="mt-0.5 font-medium">
                        {kidLevelLabel(recipe.funMeta.kidLevel)}
                      </dd>
                    </div>
                  )}
              </dl>
            </ScallopedMetaCard>

            {/* Batch Scaling Controls */}
            <div className="mt-4 rounded-2xl border border-[var(--lavender)]/45 bg-[var(--sugar-cloud)] p-3.5 text-center">
              <p className="text-[11px] font-bold tracking-wider text-[var(--lavender-deep)] uppercase">
                Scale Batch
              </p>
              <div className="mt-2 flex flex-wrap justify-center gap-1.5 text-xs font-bold">
                {[0.5, 1, 2].map((mult) => (
                  <button
                    key={mult}
                    type="button"
                    onClick={() => setScale(mult)}
                    className={`rounded-full px-3 py-1 transition ${
                      scale === mult
                        ? "bg-[var(--lavender-deep)] text-white"
                        : "border border-[var(--lavender)]/50 bg-white text-[var(--muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {mult === 0.5 ? "½×" : `${mult}×`}
                  </button>
                ))}
                {hasMetricIngredients && (
                  <button
                    type="button"
                    onClick={() => setPreferMetric((m) => !m)}
                    className={`rounded-full px-3 py-1 transition ${
                      preferMetric
                        ? "bg-[var(--robin-egg)] text-[var(--robin-ink)]"
                        : "border border-[var(--lavender)]/50 bg-white text-[var(--muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {preferMetric ? "Grams" : "US"}
                  </button>
                )}
              </div>
              {scale !== 1 && (
                <p className="mt-2 text-[11px] leading-snug text-[var(--rose-ink)]">
                  Pan sizes &amp; bake times don’t scale linearly—watch visual
                  doneness cues!
                </p>
              )}
            </div>
          </div>

          {/* Ingredients List in Bryant-like Quicksand */}
          <div className="md:col-span-8">
            <h2 className="text-2xl font-bold text-[var(--lavender-deep)]">
              Ingredients:
            </h2>

            {recipe.meta.ingredientNote && (
              <p className="font-story mt-1.5 text-sm italic text-[var(--muted)]">
                ({recipe.meta.ingredientNote})
              </p>
            )}

            <div className="mt-4 space-y-5">
              {groupedIngredients.map((group, gIdx) => (
                <div key={gIdx}>
                  {group.title && (
                    <h3 className="mb-2 text-base font-bold text-[var(--ink)]">
                      {group.title}
                    </h3>
                  )}
                  <ul className="space-y-2.5">
                    {group.items.map(({ index, item }) => {
                      const checked = Boolean(checkedIngredients[index]);
                      return (
                        <li key={index}>
                          <label className="flex cursor-pointer items-start gap-3 text-[15px] font-semibold leading-snug">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setCheckedIngredients((prev) => ({
                                  ...prev,
                                  [index]: !prev[index],
                                }))
                              }
                              className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[var(--rose-ink)]"
                            />
                            <span
                              className={
                                checked
                                  ? "text-[var(--muted)] line-through decoration-[var(--rose)]"
                                  : "text-[var(--ink)]"
                              }
                            >
                              {formatScaledIngredient(
                                item,
                                scale,
                                preferMetric,
                              )}
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Second Lavender Wavy Hairline Divider */}
        <WavyDivider className="my-10" />

        {/* Instructions with Ornate Green-Fairy-Inspired Numerals */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-2xl font-bold text-[var(--lavender-deep)]">
              Instructions:
            </h2>
            <button
              type="button"
              onClick={() => setKitchenMode(true)}
              className="text-xs font-bold text-[var(--rose-ink)] underline decoration-[var(--ribbon-pink)] underline-offset-4 hover:text-[var(--ink)]"
            >
              Switch to big-type Kitchen Mode →
            </button>
          </div>

          <ol className="mt-6 space-y-6">
            {recipe.steps.map((step, idx) => {
              const done = Boolean(completedSteps[idx]);
              return (
                <li
                  key={idx}
                  className={`flex gap-4 rounded-2xl border p-4 transition sm:p-5 ${
                    done
                      ? "border-[var(--robin-egg)] bg-[var(--gingham-blue-soft)]/55 opacity-75"
                      : "border-transparent hover:border-[var(--lavender)]/35 hover:bg-[var(--sugar-cloud)]/50"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setCompletedSteps((prev) => ({
                        ...prev,
                        [idx]: !prev[idx],
                      }))
                    }
                    title="Mark step complete"
                    className="font-display shrink-0 self-start text-2xl leading-none text-[var(--ink)] transition hover:text-[var(--rose-ink)] sm:text-3xl"
                  >
                    {done ? "✓" : `${idx + 1}.`}
                  </button>

                  <div className="flex-1">
                    <p className="font-story text-lg leading-8 text-[var(--ink)]/92">
                      {step.text}
                    </p>

                    {(step.kidJob ||
                      step.adultSafety ||
                      step.sensoryCue ||
                      step.timerMinutes) && (
                      <div className="mt-3.5 flex flex-wrap items-center gap-2">
                        {step.kidJob && (
                          <span className="rounded-full bg-[var(--robin-egg)]/65 px-3 py-0.5 text-xs font-bold text-[var(--robin-ink)]">
                            Margot’s Job: {step.kidJob}
                          </span>
                        )}
                        {step.adultSafety && (
                          <span className="rounded-full bg-[var(--blush)] px-3 py-0.5 text-xs font-bold text-[var(--rose-ink)]">
                            Adult Heat
                          </span>
                        )}
                        {step.sensoryCue && (
                          <span className="rounded-full bg-[var(--lavender-note)] px-3 py-0.5 text-xs font-bold text-[var(--lavender-ink)]">
                            Look for: {step.sensoryCue}
                          </span>
                        )}
                        {step.timerMinutes && (
                          <button
                            type="button"
                            onClick={() =>
                              startTimer(
                                step.timerMinutes!,
                                step.timerLabel || `Step ${idx + 1}`,
                                step.lockTimer,
                              )
                            }
                            className="rounded-full bg-[var(--ink)] px-3.5 py-1 text-xs font-bold text-white transition hover:bg-[var(--rose-ink)]"
                          >
                            ⏱ Start{" "}
                            {step.timerLabel || `${step.timerMinutes} min`}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Family Kitchen Memory Log */}
        <section className="mt-12 rounded-3xl border border-[var(--lavender)]/45 bg-[var(--sugar-cloud)] p-6">
          <div className="flex items-center gap-2">
            <HeartDoodle className="h-4 w-4 text-[var(--rose-ink)]" />
            <h3 className="text-lg font-bold text-[var(--lavender-deep)]">
              Family Kitchen Memory Log
            </h3>
          </div>
          <p className="font-story mt-1 text-base italic text-[var(--muted)]">
            Jot down what Margot or Baby Jo said while making this (saved on
            this device).
          </p>

          <form onSubmit={saveMemory} className="mt-4 flex gap-2">
            <input
              type="text"
              value={memoryDraft}
              onChange={(e) => setMemoryDraft(e.target.value)}
              placeholder="e.g., Margot added extra cinnamon and Daddy snuck two..."
              className="flex-1 rounded-full border border-[var(--lavender)] bg-white px-4 py-2 text-sm text-[var(--ink)] focus:border-[var(--rose-ink)] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-[var(--rose-ink)] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#9E3958]"
            >
              Save Note
            </button>
          </form>

          {memories.length > 0 && (
            <ul className="mt-4 space-y-2">
              {memories.map((m) => (
                <li
                  key={m.id}
                  className="rounded-2xl border border-[var(--lavender)]/30 bg-white px-4 py-3 text-sm"
                >
                  <span className="font-hand text-lg text-[var(--rose-ink)]">
                    {m.date}
                  </span>
                  <p className="font-story mt-0.5 text-base text-[var(--ink)]">
                    {m.note}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Running Book Footer & Prev / Next */}
        <div className="mt-14 flex flex-col items-center">
          <BotanicalSprigSvg className="h-4 w-24" />
          <p className="mt-2 text-xs font-bold tracking-[0.2em] text-[var(--lavender-deep)] uppercase">
            Christine Chang and Margot Mateo
          </p>
        </div>

        <nav className="mt-8 flex flex-col justify-between gap-4 border-t border-[var(--lavender)]/35 pt-7 sm:flex-row">
          {prevRecipe ? (
            <Link
              href={`/recipes/${prevRecipe.slug}`}
              className="group rounded-2xl border border-[var(--lavender)]/45 bg-white px-5 py-4 transition hover:border-[var(--rose)]"
            >
              <span className="text-xs font-bold tracking-wider text-[var(--muted)] uppercase">
                ← Previous Recipe
              </span>
              <span className="mt-1 block text-base font-bold tracking-wide text-[var(--lavender-deep)] uppercase group-hover:text-[var(--rose-ink)]">
                {prevRecipe.title}
              </span>
            </Link>
          ) : (
            <div />
          )}

          {nextRecipe && (
            <Link
              href={`/recipes/${nextRecipe.slug}`}
              className="group rounded-2xl border border-[var(--lavender)]/45 bg-white px-5 py-4 text-right transition hover:border-[var(--rose)]"
            >
              <span className="text-xs font-bold tracking-wider text-[var(--muted)] uppercase">
                Next Recipe →
              </span>
              <span className="mt-1 block text-base font-bold tracking-wide text-[var(--lavender-deep)] uppercase group-hover:text-[var(--rose-ink)]">
                {nextRecipe.title}
              </span>
            </Link>
          )}
        </nav>
      </article>

      <TimerDock
        timers={timers}
        onToggle={toggleTimer}
        onAddMinute={addMinute}
        onRemove={removeTimer}
      />
    </div>
  );
}

function TimerDock({
  timers,
  onToggle,
  onAddMinute,
  onRemove,
}: {
  timers: ActiveTimer[];
  onToggle: (id: string) => void;
  onAddMinute: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  if (timers.length === 0) return null;

  return (
    <div className="fixed right-4 bottom-4 left-4 z-40 mx-auto flex max-w-3xl flex-wrap justify-center gap-2.5">
      {timers.map((timer) => (
        <div
          key={timer.id}
          className={`flex items-center gap-3 rounded-full border px-4 py-2.5 text-sm shadow-xl backdrop-blur-md ${
            timer.finished
              ? "border-[#E67E9D] bg-[#B84768] text-white"
              : timer.locked
                ? "border-[#A6D7DF] bg-[#1E1D22] text-white"
                : "border-[#B8B0CD]/40 bg-[#1E1D22]/95 text-white"
          }`}
        >
          <span className="font-bold">
            {timer.locked && !timer.finished ? "🔒 " : "⏱ "}
            {timer.label}
          </span>
          <span className="tabular-nums font-mono text-base font-bold text-[#A6D7DF]">
            {timer.finished ? "DONE!" : formatClock(timer.remainingSeconds)}
          </span>
          {!timer.finished && (
            <button
              type="button"
              onClick={() => onToggle(timer.id)}
              className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-bold hover:bg-white/25"
            >
              {timer.running ? "Pause" : "Resume"}
            </button>
          )}
          <button
            type="button"
            onClick={() => onAddMinute(timer.id)}
            className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-bold hover:bg-white/25"
          >
            +1m
          </button>
          <button
            type="button"
            onClick={() => onRemove(timer.id)}
            className="rounded-full bg-white/10 px-2 py-0.5 text-xs hover:bg-white/25"
            aria-label="Dismiss timer"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
