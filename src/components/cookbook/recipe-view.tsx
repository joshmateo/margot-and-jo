"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Chapter, Recipe } from "@/lib/cookbook/types";
import { formatScaledIngredient, kidLevelLabel } from "@/lib/cookbook";
import {
  BotanicalSprigSvg,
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
    // Audio unavailable or blocked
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
  const timerSeqRef = useRef(0);

  const storageKey = `batter-together:memories:${recipe.slug}`;

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(storageKey);
        if (raw) {
          setMemories(JSON.parse(raw) as KitchenMemory[]);
        }
      } catch {
        // Ignore storage errors
      }
    });
    return () => {
      active = false;
    };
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
    timerSeqRef.current += 1;
    const id = `timer-${timerSeqRef.current}`;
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

  // Swiss Instrument Kitchen Mode
  if (kitchenMode) {
    const step = recipe.steps[activeStepIndex] || recipe.steps[0];
    const surface = darkKitchen
      ? "bg-[#151417] text-[#FAF7F8]"
      : "bg-white text-[#1A1819]";
    const borderCol = darkKitchen ? "border-white/15" : "border-black/12";
    const muted = darkKitchen ? "text-[#B8B0CD]" : "text-[#655E68]";

    return (
      <div className={`min-h-screen transition-colors ${surface}`}>
        {/* Top Swiss Instrument Bar */}
        <div className={`sticky top-0 z-30 border-b bg-inherit/95 backdrop-blur-md ${borderCol}`}>
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-3.5">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  window.speechSynthesis?.cancel();
                  setSpeaking(false);
                  setKitchenMode(false);
                }}
                className={`border px-3 py-1 font-mono text-[11px] tracking-[0.1em] uppercase transition hover:bg-current/10 ${borderCol}`}
              >
                ← Story
              </button>
              <span className="text-sm font-semibold tracking-tight sm:text-base">
                {recipe.title}
              </span>
            </div>

            <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.08em] uppercase">
              {wakeLockActive && (
                <span className="hidden items-center gap-1.5 bg-[#A6D7DF]/18 px-2.5 py-1 text-[#A6D7DF] sm:inline-flex">
                  <span className="h-1.5 w-1.5 bg-[#A6D7DF]" />
                  Wake Lock
                </span>
              )}
              <button
                type="button"
                onClick={() => setDarkKitchen((d) => !d)}
                className={`border px-2.5 py-1 transition hover:bg-current/10 ${borderCol}`}
              >
                {darkKitchen ? "Light" : "Dark"}
              </button>
              <Link
                href="/home"
                className={`border px-2.5 py-1 transition hover:bg-current/10 ${borderCol}`}
              >
                Home Lights ↗
              </Link>
            </div>
          </div>

          <div className="h-[2px] w-full bg-current/10">
            <div
              className="h-full bg-[#E67E9D] transition-all duration-300"
              style={{
                width: `${((activeStepIndex + 1) / Math.max(recipe.steps.length, 1)) * 100}%`,
              }}
            />
          </div>
        </div>

        {/* Focused Step Canvas */}
        <div className="mx-auto max-w-5xl px-5 py-10 sm:py-14">
          <div className={`flex flex-wrap items-center justify-between gap-3 border-b pb-4 ${borderCol}`}>
            <span className={`font-mono text-xs tracking-[0.14em] uppercase ${muted}`}>
              STEP {String(activeStepIndex + 1).padStart(2, "0")} /{" "}
              {String(recipe.steps.length).padStart(2, "0")}
            </span>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.08em] uppercase">
              {step?.kidJob && (
                <span className="bg-[#A6D7DF] px-2.5 py-1 font-semibold text-[#17363E]">
                  Margot’s Job: {step.kidJob}
                </span>
              )}
              {step?.adultSafety && (
                <span className="bg-[#F3B7BB] px-2.5 py-1 font-semibold text-[#6E1F34]">
                  Adult Heat Check
                </span>
              )}
            </div>
          </div>

          <div className="py-8 sm:py-12">
            <p className="font-story text-2xl leading-[1.5] sm:text-4xl sm:leading-[1.45]">
              {step?.text}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              {step?.sensoryCue && (
                <div className={`border-l-2 border-[#B8B0CD] pl-3.5 text-sm ${muted}`}>
                  <span className="font-mono text-[10px] tracking-[0.12em] uppercase block">
                    Bubbee’s Look Cue
                  </span>
                  <span className="font-story text-lg italic capitalize text-current">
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
                  className="bg-[#A6D7DF] px-5 py-2.5 font-mono text-xs font-semibold tracking-[0.1em] text-[#17363E] uppercase transition hover:brightness-105"
                >
                  {step.lockTimer ? "🔒 Locked Timer:" : "⏱ Timer:"}{" "}
                  {step.timerLabel || `${step.timerMinutes} min`}
                </button>
              )}

              <button
                type="button"
                onClick={() => step && speakStep(step.text)}
                className={`border px-4 py-2.5 font-mono text-xs tracking-[0.1em] uppercase transition hover:bg-current/10 ${borderCol}`}
              >
                {speaking ? "Stop Audio" : "Read Aloud"}
              </button>
            </div>
          </div>

          {/* Step Controls */}
          <div className={`flex items-center justify-between gap-4 border-t pt-6 ${borderCol}`}>
            <button
              type="button"
              disabled={activeStepIndex === 0}
              onClick={() => {
                window.speechSynthesis?.cancel();
                setSpeaking(false);
                setActiveStepIndex((i) => Math.max(0, i - 1));
              }}
              className={`border px-6 py-3 font-mono text-xs tracking-[0.12em] uppercase transition hover:bg-current/10 disabled:opacity-30 ${borderCol}`}
            >
              ← Prev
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
                className="bg-[#E67E9D] px-7 py-3 font-mono text-xs font-semibold tracking-[0.12em] text-white uppercase transition hover:brightness-95"
              >
                Next Step →
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCompleteRecipe}
                className="bg-[#A6D7DF] px-7 py-3 font-mono text-xs font-semibold tracking-[0.12em] text-[#17363E] uppercase transition hover:brightness-105"
              >
                Complete Recipe ✓
              </button>
            )}
          </div>

          {celebrating && (
            <div className="mt-8 border border-[#F3B7BB]/50 bg-[#FADFDF]/12 p-6 text-center">
              <p className="font-hand text-3xl text-[#F3B7BB]">
                Chef Margot &amp; Family Did It!
              </p>
              <p className="font-story mt-1.5 text-lg opacity-90">
                Secret ingredient L-O-V-E added. Return to Story Mode to log a
                kitchen memory.
              </p>
            </div>
          )}

          {/* Reference Ingredients */}
          <details className={`mt-10 border p-5 ${borderCol}`}>
            <summary className="cursor-pointer font-mono text-xs font-semibold tracking-[0.12em] uppercase">
              Ingredients ({recipe.ingredients.length}) · {scale}× Batch
            </summary>
            <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {recipe.ingredients.map((ing, idx) => (
                <li key={idx}>
                  <label className="flex cursor-pointer items-start gap-2.5 text-sm">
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
                          ? "line-through opacity-45"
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

  // Story Mode — Swiss 4/8 Culinary Broadsheet Spread
  const isPinkChapter = recipe.chapterNumber % 2 === 1;

  return (
    <div className="bg-[var(--porcelain)] pb-28">
      {/* Top 1px Ruled Chapter Spec Bar */}
      <div className="border-b border-[var(--rule)] bg-[var(--sugar-cloud)]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-8 lg:px-12">
          <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.12em] text-[var(--muted)] uppercase">
            <span
              className={`h-3.5 w-3.5 border border-[var(--lavender)] ${
                isPinkChapter ? "gingham-pink" : "gingham-blue"
              }`}
            />
            <Link href="/" className="hover:text-[var(--ink)]">
              00 Index
            </Link>
            <span>/</span>
            <Link
              href={`/#${recipe.chapterId}`}
              className="hover:text-[var(--ink)]"
            >
              Ch. 0{recipe.chapterNumber} · {recipe.chapterTitle}
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setKitchenMode(true)}
            className="bg-[var(--ink)] px-4 py-2 font-mono text-[11px] font-medium tracking-[0.12em] text-white uppercase transition hover:bg-[var(--rose-ink)]"
          >
            Enter Kitchen Mode ↗
          </button>
        </div>
      </div>

      {/* Main 12-Column Swiss Broadsheet Spread */}
      <div className="mx-auto grid max-w-[1440px] lg:grid-cols-12">
        {/* Left 4 Columns: Sticky Culinary Spec Rail + Ingredients */}
        <aside className="border-b border-[var(--rule)] px-5 py-10 sm:px-8 lg:col-span-4 lg:border-r lg:border-b-0 lg:px-10 lg:py-12">
          <div className="lg:sticky lg:top-20">
            {/* Print-Proof Scalloped Blush Lattice Meta Card */}
            <ScallopedMetaCard className="rounded-none">
              <dl className="grid grid-cols-2 gap-4 text-sm text-[var(--ink)]">
                {recipe.meta.prepTime && (
                  <div>
                    <dt className="font-mono text-[10px] tracking-[0.12em] text-[var(--muted)] uppercase">
                      Prep Time
                    </dt>
                    <dd className="tabular-nums mt-0.5 font-semibold">
                      {recipe.meta.prepTime}
                    </dd>
                  </div>
                )}
                {recipe.meta.cookTime && (
                  <div>
                    <dt className="font-mono text-[10px] tracking-[0.12em] text-[var(--muted)] uppercase">
                      Cook / Bake
                    </dt>
                    <dd className="tabular-nums mt-0.5 font-semibold">
                      {recipe.meta.cookTime}
                    </dd>
                  </div>
                )}
                {recipe.meta.totalTime && (
                  <div>
                    <dt className="font-mono text-[10px] tracking-[0.12em] text-[var(--muted)] uppercase">
                      Total
                    </dt>
                    <dd className="tabular-nums mt-0.5 font-semibold">
                      {recipe.meta.totalTime}
                    </dd>
                  </div>
                )}
                {recipe.meta.yieldText && (
                  <div>
                    <dt className="font-mono text-[10px] tracking-[0.12em] text-[var(--muted)] uppercase">
                      Yield
                    </dt>
                    <dd className="tabular-nums mt-0.5 font-semibold">
                      {recipe.meta.yieldText}
                    </dd>
                  </div>
                )}
              </dl>
            </ScallopedMetaCard>

            {/* Swiss Segmented Scaling Bar */}
            <div className="mt-6 flex items-center justify-between border-y border-[var(--rule)] py-3">
              <span className="font-mono text-[10px] tracking-[0.12em] text-[var(--muted)] uppercase">
                Batch Scale
              </span>
              <div className="flex items-center gap-1 font-mono text-[11px]">
                <div className="flex border border-[var(--rule)]">
                  {[0.5, 1, 2].map((mult) => (
                    <button
                      key={mult}
                      type="button"
                      onClick={() => setScale(mult)}
                      className={`border-r border-[var(--rule)] px-2.5 py-1 last:border-r-0 transition ${
                        scale === mult
                          ? "bg-[var(--ink)] text-white"
                          : "bg-white text-[var(--muted)] hover:text-[var(--ink)]"
                      }`}
                    >
                      {mult === 0.5 ? "½×" : `${mult}×`}
                    </button>
                  ))}
                </div>
                {hasMetricIngredients && (
                  <button
                    type="button"
                    onClick={() => setPreferMetric((m) => !m)}
                    className={`border border-[var(--rule)] px-2.5 py-1 uppercase transition ${
                      preferMetric
                        ? "bg-[var(--robin-egg)] text-[var(--robin-ink)]"
                        : "bg-white text-[var(--muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {preferMetric ? "G" : "US"}
                  </button>
                )}
              </div>
            </div>

            {scale !== 1 && (
              <p className="mt-2.5 border-l-2 border-[var(--rose)] pl-3 text-xs text-[var(--rose-ink)]">
                Pan sizes &amp; bake times don’t scale linearly — watch visual
                doneness cues.
              </p>
            )}

            {/* Ingredients Ledger */}
            <div className="mt-7">
              <h2 className="font-mono text-xs font-semibold tracking-[0.14em] text-[var(--lavender-deep)] uppercase">
                Ingredients ({recipe.ingredients.length})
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
                      <h3 className="mb-2 border-b border-[var(--rule)] pb-1 font-mono text-[11px] font-semibold tracking-[0.08em] text-[var(--ink)] uppercase">
                        {group.title}
                      </h3>
                    )}
                    <ul className="divide-y divide-[var(--rule)]/70">
                      {group.items.map(({ index, item }) => {
                        const checked = Boolean(checkedIngredients[index]);
                        return (
                          <li key={index} className="py-2">
                            <label className="flex cursor-pointer items-start gap-2.5 text-sm leading-snug">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  setCheckedIngredients((prev) => ({
                                    ...prev,
                                    [index]: !prev[index],
                                  }))
                                }
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[var(--rose-ink)]"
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
          </div>
        </aside>

        {/* Right 8 Columns: Editorial Story Spine + Method */}
        <article className="px-5 py-10 sm:px-8 lg:col-span-8 lg:px-14 lg:py-14">
          <header>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.12em] uppercase">
              <span className="bg-[var(--blush)] px-2.5 py-1 font-semibold text-[var(--rose-ink)]">
                {kidLevelLabel(recipe.funMeta.kidLevel)}
              </span>
              {recipe.funMeta.heritage.map((h) => (
                <span
                  key={h}
                  className="border border-[var(--rule)] px-2.5 py-1 text-[var(--muted)]"
                >
                  {h === "taiwanese"
                    ? "Taiwanese Roots"
                    : h === "jewish"
                      ? "Jewish Roots"
                      : "Family Classic"}
                </span>
              ))}
            </div>

            <h1 className="mt-5 text-3xl font-semibold leading-[1.06] tracking-[-0.03em] text-[var(--lavender-deep)] sm:text-5xl">
              {recipe.title}
            </h1>
          </header>

          {/* Editorial Headnote in EB Garamond */}
          <section className="font-story mt-7 max-w-[62ch] space-y-4 text-lg leading-8 text-[var(--ink)]/92 sm:text-[1.22rem] sm:leading-[1.82]">
            {recipe.story.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </section>

          {/* Signature Print-Proof Family Note Bands */}
          {recipe.voices.length > 0 && (
            <section className="mt-8 space-y-3.5">
              {recipe.voices.map((voice, idx) => {
                const bandStyle =
                  voice.speaker === "margot"
                    ? "border-l-[3px] border-[var(--robin-ink)] bg-[var(--robin-egg)] text-[var(--robin-ink)]"
                    : voice.speaker === "laolao"
                      ? "border-l-[3px] border-[var(--matcha-ink)] bg-[var(--matcha-note)] text-[var(--matcha-ink)]"
                      : "border-l-[3px] border-[var(--lavender-ink)] bg-[var(--lavender-note)] text-[var(--lavender-ink)]";
                return (
                  <div
                    key={`${voice.speaker}-${idx}`}
                    className={`px-6 py-5 ${bandStyle}`}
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

          {recipe.photos && recipe.photos.length > 0 && (
            <section className="mt-8">
              <div
                className={`grid gap-3 ${
                  recipe.photos.length === 1
                    ? "grid-cols-1"
                    : "grid-cols-1 sm:grid-cols-2"
                }`}
              >
                {recipe.photos.map((photoSrc, pIdx) => (
                  <figure
                    key={photoSrc}
                    className="border border-[var(--lavender)]/65 bg-[var(--sugar-cloud)] p-2"
                  >
                    <div
                      className={`relative overflow-hidden ${
                        recipe.photos!.length === 1
                          ? "aspect-[4/3]"
                          : "aspect-[4/5]"
                      }`}
                    >
                      <Image
                        src={photoSrc}
                        alt={`${recipe.title} — photo ${pIdx + 1}`}
                        fill
                        sizes={
                          recipe.photos!.length === 1
                            ? "(max-width: 1024px) 92vw, 760px"
                            : "(max-width: 640px) 92vw, 380px"
                        }
                        className="object-cover"
                      />
                    </div>
                    <figcaption className="mt-1.5 flex items-center justify-between font-mono text-[10px] tracking-[0.12em] text-[var(--muted)] uppercase">
                      <span>
                        FIG. {String(pIdx + 1).padStart(2, "0")} · {recipe.title}
                      </span>
                      <span>PRINT EDITION</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}

          <WavyDivider className="my-10" />

          {/* Swiss Ruled Method Ledger */}
          <section>
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4">
              <h2 className="font-mono text-xs font-semibold tracking-[0.14em] text-[var(--lavender-deep)] uppercase">
                Method · {String(recipe.steps.length).padStart(2, "0")} Steps
              </h2>
              <button
                type="button"
                onClick={() => setKitchenMode(true)}
                className="font-mono text-[11px] tracking-[0.08em] text-[var(--rose-ink)] uppercase underline underline-offset-4 hover:text-[var(--ink)]"
              >
                Open Kitchen Mode ↗
              </button>
            </div>

            <ol className="divide-y divide-[var(--rule)] border-t border-[var(--rule)]">
              {recipe.steps.map((step, idx) => {
                const done = Boolean(completedSteps[idx]);
                return (
                  <li
                    key={idx}
                    className={`grid grid-cols-12 gap-4 py-6 transition ${
                      done ? "opacity-55" : ""
                    }`}
                  >
                    <div className="col-span-2 sm:col-span-1">
                      <button
                        type="button"
                        onClick={() =>
                          setCompletedSteps((prev) => ({
                            ...prev,
                            [idx]: !prev[idx],
                          }))
                        }
                        title="Toggle step done"
                        className={`font-mono text-sm font-semibold transition ${
                          done
                            ? "text-[var(--rose-ink)]"
                            : "text-[var(--lavender-deep)] hover:text-[var(--ink)]"
                        }`}
                      >
                        {done ? "✓" : String(idx + 1).padStart(2, "0")}
                      </button>
                    </div>

                    <div className="col-span-10 sm:col-span-11">
                      <p className="font-story max-w-[62ch] text-lg leading-8 text-[var(--ink)]/92">
                        {step.text}
                      </p>

                      {(step.kidJob ||
                        step.adultSafety ||
                        step.sensoryCue ||
                        step.timerMinutes) && (
                        <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.08em] uppercase">
                          {step.kidJob && (
                            <span className="bg-[var(--robin-egg)]/75 px-2.5 py-1 font-semibold text-[var(--robin-ink)]">
                              Margot’s Job: {step.kidJob}
                            </span>
                          )}
                          {step.adultSafety && (
                            <span className="bg-[var(--blush)] px-2.5 py-1 font-semibold text-[var(--rose-ink)]">
                              Adult Heat
                            </span>
                          )}
                          {step.sensoryCue && (
                            <span className="bg-[var(--lavender-note)] px-2.5 py-1 text-[var(--lavender-ink)]">
                              Look: {step.sensoryCue}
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
                              className="bg-[var(--ink)] px-3 py-1 font-semibold text-white transition hover:bg-[var(--rose-ink)]"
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
          <section className="mt-12 border border-[var(--rule)] bg-[var(--sugar-cloud)] p-6">
            <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[var(--lavender-deep)] uppercase">
              Kitchen Memory Log
            </p>
            <p className="font-story mt-1 text-base italic text-[var(--muted)]">
              Record what Margot or Baby Jo said while making this (stored on
              this device).
            </p>

            <form onSubmit={saveMemory} className="mt-4 flex gap-2">
              <input
                type="text"
                value={memoryDraft}
                onChange={(e) => setMemoryDraft(e.target.value)}
                placeholder="e.g., Margot added extra cinnamon and Daddy snuck two..."
                className="flex-1 border border-[var(--rule)] bg-white px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
              />
              <button
                type="submit"
                className="bg-[var(--ink)] px-4 py-2 font-mono text-[11px] font-medium tracking-[0.1em] text-white uppercase transition hover:bg-[var(--rose-ink)]"
              >
                Save
              </button>
            </form>

            {memories.length > 0 && (
              <ul className="mt-4 divide-y divide-[var(--rule)] border-t border-[var(--rule)]">
                {memories.map((m) => (
                  <li key={m.id} className="py-3">
                    <span className="font-mono text-[10px] tracking-[0.1em] text-[var(--rose-ink)] uppercase">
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

          {/* Colophon & Prev / Next */}
          <div className="mt-14 flex items-center gap-4">
            <BotanicalSprigSvg className="h-4 w-20 shrink-0" />
            <span className="h-px flex-1 bg-[var(--rule)]" />
            <span className="font-mono text-[10px] tracking-[0.16em] text-[var(--muted)] uppercase">
              CHRISTINE CHANG &amp; MARGOT MATEO
            </span>
          </div>

          <nav className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {prevRecipe ? (
              <Link
                href={`/recipes/${prevRecipe.slug}`}
                className="group border border-[var(--rule)] bg-white p-4 transition hover:border-[var(--ink)]"
              >
                <span className="font-mono text-[10px] tracking-[0.12em] text-[var(--muted)] uppercase">
                  ← Previous
                </span>
                <span className="mt-1 block text-base font-semibold text-[var(--ink)] group-hover:text-[var(--rose-ink)]">
                  {prevRecipe.title}
                </span>
              </Link>
            ) : (
              <div />
            )}

            {nextRecipe && (
              <Link
                href={`/recipes/${nextRecipe.slug}`}
                className="group border border-[var(--rule)] bg-white p-4 text-right transition hover:border-[var(--ink)]"
              >
                <span className="font-mono text-[10px] tracking-[0.12em] text-[var(--muted)] uppercase">
                  Next →
                </span>
                <span className="mt-1 block text-base font-semibold text-[var(--ink)] group-hover:text-[var(--rose-ink)]">
                  {nextRecipe.title}
                </span>
              </Link>
            )}
          </nav>
        </article>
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
    <div className="fixed right-4 bottom-4 left-4 z-40 mx-auto flex max-w-3xl flex-wrap justify-center gap-2">
      {timers.map((timer) => (
        <div
          key={timer.id}
          className={`flex items-center gap-3 border px-4 py-2.5 text-xs shadow-xl backdrop-blur-md ${
            timer.finished
              ? "border-[#E67E9D] bg-[#B23F61] text-white"
              : timer.locked
                ? "border-[#A6D7DF] bg-[#151417] text-white"
                : "border-white/20 bg-[#151417]/95 text-white"
          }`}
        >
          <span className="font-mono font-semibold tracking-wider uppercase">
            {timer.locked && !timer.finished ? "🔒 " : "⏱ "}
            {timer.label}
          </span>
          <span className="tabular-nums font-mono text-sm font-bold text-[#A6D7DF]">
            {timer.finished ? "DONE!" : formatClock(timer.remainingSeconds)}
          </span>
          {!timer.finished && (
            <button
              type="button"
              onClick={() => onToggle(timer.id)}
              className="border border-white/25 px-2 py-0.5 font-mono text-[10px] uppercase hover:bg-white/15"
            >
              {timer.running ? "Pause" : "Resume"}
            </button>
          )}
          <button
            type="button"
            onClick={() => onAddMinute(timer.id)}
            className="border border-white/25 px-2 py-0.5 font-mono text-[10px] uppercase hover:bg-white/15"
          >
            +1m
          </button>
          <button
            type="button"
            onClick={() => onRemove(timer.id)}
            className="px-1.5 py-0.5 font-mono text-xs hover:bg-white/15"
            aria-label="Dismiss timer"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
