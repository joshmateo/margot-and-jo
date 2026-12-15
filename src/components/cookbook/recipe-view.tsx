"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Chapter, Recipe } from "@/lib/cookbook/types";
import { formatScaledIngredient, kidLevelLabel } from "@/lib/cookbook";
import { HeartDoodle, KitchenDoodle } from "./doodles";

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
  chapter,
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

  // Load saved kitchen memories for this recipe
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
    const groups: Array<{ title?: string; items: Array<{ index: number; item: Recipe["ingredients"][number] }> }> = [];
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
      ? "bg-[#1C1917] text-[#FAF6EE]"
      : "bg-[#FAF6EE] text-[#261E1A]";
    const cardSurface = darkKitchen
      ? "bg-white/6 border-white/12"
      : "bg-[#F2E9DA] border-[#261E1A]/12";
    const muted = darkKitchen ? "text-stone-400" : "text-[#6B5B51]";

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
                className="rounded-full border border-current/20 px-3.5 py-1.5 text-xs font-semibold transition hover:bg-current/10"
              >
                ← Story Mode
              </button>
              <span className="font-display text-base font-semibold sm:text-lg">
                {recipe.title}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {wakeLockActive && (
                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Screen Awake
                </span>
              )}
              <button
                type="button"
                onClick={() => setDarkKitchen((d) => !d)}
                className="rounded-full border border-current/20 px-3 py-1.5 text-xs font-semibold transition hover:bg-current/10"
              >
                {darkKitchen ? "Light Paper" : "Cast Iron Dark"}
              </button>
              <Link
                href="/home"
                className="rounded-full border border-current/20 px-3 py-1.5 text-xs font-semibold transition hover:bg-current/10"
              >
                Home Lights
              </Link>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="h-1 w-full bg-current/10">
            <div
              className="h-full bg-[var(--honey)] transition-all duration-300"
              style={{
                width: `${((activeStepIndex + 1) / Math.max(recipe.steps.length, 1)) * 100}%`,
              }}
            />
          </div>
        </div>

        {/* Active Step Focus */}
        <div className="mx-auto max-w-4xl px-5 py-8 sm:py-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className={`text-xs font-bold uppercase tracking-widest ${muted}`}>
              Step {activeStepIndex + 1} of {recipe.steps.length}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {step?.kidJob && (
                <span className="rounded-full bg-[#D99432]/20 px-3.5 py-1 text-xs font-bold text-[#E7A846]">
                  Margot’s Job: {step.kidJob}
                </span>
              )}
              {step?.adultSafety && (
                <span className="rounded-full bg-[#C84B4B]/20 px-3.5 py-1 text-xs font-bold text-[#E66C6C]">
                  Adult Heat / Oven Check
                </span>
              )}
            </div>
          </div>

          <div className={`mt-5 rounded-[2rem] border p-6 sm:p-10 ${cardSurface}`}>
            <p className="text-xl leading-relaxed font-medium sm:text-2xl sm:leading-10">
              {step?.text}
            </p>

            {/* Sensory Cue & Timer Controls */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {step?.sensoryCue && (
                <div className="rounded-2xl border border-[#3B5B8A]/30 bg-[#3B5B8A]/15 px-4 py-2.5 text-sm">
                  <span className="font-hand mr-2 text-lg text-[#7FA6DE]">
                    Bubbee’s Look Cue:
                  </span>
                  <span className="font-medium capitalize">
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
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--honey)] px-5 py-2.5 text-sm font-bold text-[#261E1A] shadow-sm transition hover:brightness-110 active:scale-95"
                >
                  {step.lockTimer ? "Start Locked Timer:" : "Start Timer:"}{" "}
                  {step.timerLabel || `${step.timerMinutes} min`}
                </button>
              )}

              <button
                type="button"
                onClick={() => step && speakStep(step.text)}
                className="rounded-full border border-current/20 px-4 py-2.5 text-sm font-semibold transition hover:bg-current/10"
              >
                {speaking ? "Stop Reading" : "Read Step Aloud"}
              </button>
            </div>
          </div>

          {/* Step Navigation */}
          <div className="mt-6 flex items-center justify-between gap-4">
            <button
              type="button"
              disabled={activeStepIndex === 0}
              onClick={() => {
                window.speechSynthesis?.cancel();
                setSpeaking(false);
                setActiveStepIndex((i) => Math.max(0, i - 1));
              }}
              className="rounded-full border border-current/20 px-6 py-3.5 text-sm font-bold transition hover:bg-current/10 disabled:opacity-35"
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
                className="rounded-full bg-[var(--raspberry)] px-7 py-3.5 text-sm font-bold text-[#FAF6EE] shadow-md transition hover:bg-[#B23E3E] active:scale-95"
              >
                Done · Next Step →
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCompleteRecipe}
                className="rounded-full bg-[var(--sage)] px-7 py-3.5 text-sm font-bold text-[#FAF6EE] shadow-md transition hover:brightness-110 active:scale-95"
              >
                We Made It! Celebrate
              </button>
            )}
          </div>

          {celebrating && (
            <div className="mt-8 rounded-3xl border border-[#D99432]/40 bg-[#D99432]/15 p-6 text-center">
              <p className="font-hand text-3xl text-[#E7A846]">
                Chef Margot &amp; Family Did It!
              </p>
              <p className="font-story mt-2 text-base opacity-90">
                Secret ingredient L-O-V-E added. Snap a photo or jot down a quick
                kitchen memory back in Story Mode.
              </p>
            </div>
          )}

          {/* Quick Reference Ingredients Drawer */}
          <details className={`mt-10 rounded-3xl border p-5 ${cardSurface}`}>
            <summary className="cursor-pointer font-display text-lg font-semibold">
              Ingredients Reference ({recipe.ingredients.length}) ·{" "}
              <span className="font-sans text-xs font-semibold opacity-75">
                {scale}× Batch
              </span>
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
                      className="mt-1 h-4 w-4 accent-[var(--honey)]"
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

  // Story Mode (Default Editorial View)
  return (
    <div className="paper-grain pb-28">
      <div className="mx-auto max-w-5xl px-5 pt-8 sm:px-8 sm:pt-12">
        {/* Breadcrumb & Mode Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--walnut)]">
            <Link href="/" className="hover:text-[var(--raspberry)]">
              Batter Together
            </Link>
            <span>/</span>
            <Link
              href={`/#${recipe.chapterId}`}
              className="hover:text-[var(--raspberry)]"
            >
              Chapter {recipe.chapterNumber}: {recipe.chapterTitle}
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setKitchenMode(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--raspberry)] px-5 py-2.5 text-sm font-semibold text-[#FAF6EE] shadow-sm transition hover:bg-[#B23E3E] active:scale-[0.99]"
          >
            <KitchenDoodle kind={chapter?.doodle || "whisk"} className="h-4 w-4" />
            Enter Kitchen Mode
          </button>
        </div>

        {/* Recipe Editorial Header */}
        <header className="mt-8 border-b border-[var(--ink)]/12 pb-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#D99432]/16 px-3 py-1 text-xs font-semibold text-[#8C5A10]">
              {kidLevelLabel(recipe.funMeta.kidLevel)}
            </span>
            <span className="rounded-full bg-[var(--butter)] px-3 py-1 text-xs font-semibold text-[var(--walnut)]">
              Mess Level: {"•".repeat(recipe.funMeta.messLevel)}
            </span>
            {recipe.funMeta.heritage.map((h) => (
              <span
                key={h}
                className="rounded-full border border-[var(--ink)]/12 px-3 py-1 text-xs font-semibold capitalize text-[var(--walnut)]"
              >
                {h === "taiwanese"
                  ? "Taiwanese Roots"
                  : h === "jewish"
                    ? "Jewish Roots"
                    : "Family Classic"}
              </span>
            ))}
          </div>

          <h1 className="font-display mt-4 text-4xl font-semibold leading-tight tracking-tight text-[var(--ink)] sm:text-5xl">
            {recipe.title}
          </h1>

          {/* Metadata Strip */}
          <div className="mt-6 flex flex-wrap gap-6 text-sm">
            {recipe.meta.prepTime && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--walnut)]">
                  Prep
                </p>
                <p className="tabular-nums mt-0.5 font-semibold text-[var(--ink)]">
                  {recipe.meta.prepTime}
                </p>
              </div>
            )}
            {recipe.meta.cookTime && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--walnut)]">
                  Cook / Bake
                </p>
                <p className="tabular-nums mt-0.5 font-semibold text-[var(--ink)]">
                  {recipe.meta.cookTime}
                </p>
              </div>
            )}
            {recipe.meta.totalTime && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--walnut)]">
                  Total
                </p>
                <p className="tabular-nums mt-0.5 font-semibold text-[var(--ink)]">
                  {recipe.meta.totalTime}
                </p>
              </div>
            )}
            {recipe.meta.yieldText && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--walnut)]">
                  Yield
                </p>
                <p className="tabular-nums mt-0.5 font-semibold text-[var(--ink)]">
                  {recipe.meta.yieldText}
                </p>
              </div>
            )}
          </div>
        </header>

        {/* Story & Family Marginalia Spread */}
        <section className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="font-story space-y-4 text-lg leading-8 text-[var(--ink)]/90">
              {recipe.story.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>

          {/* Multi-Voice Marginalia Notes */}
          <aside className="space-y-4 lg:col-span-5">
            {recipe.voices.map((voice, idx) => {
              const voiceStyle =
                voice.speaker === "margot"
                  ? "border-[#C84B4B]/30 bg-[#C84B4B]/8 text-[#6E1F1F]"
                  : voice.speaker === "laolao"
                    ? "border-[#4E6E58]/30 bg-[#4E6E58]/10 text-[#26402F]"
                    : "border-[#3B5B8A]/30 bg-[#3B5B8A]/10 text-[#1E3557]";
              return (
                <div
                  key={`${voice.speaker}-${idx}`}
                  className={`rounded-3xl border p-5 shadow-xs ${voiceStyle}`}
                >
                  <p className="font-hand text-2xl font-bold leading-none">
                    {voice.label}
                  </p>
                  <p className="font-story mt-2.5 text-base italic leading-relaxed text-[var(--ink)]/90">
                    “{voice.text}”
                  </p>
                </div>
              );
            })}

            {recipe.photoCount > 0 && (
              <div className="rounded-3xl border border-dashed border-[var(--ink)]/18 bg-[var(--butter)]/55 p-5">
                <div className="flex items-center gap-3">
                  <KitchenDoodle
                    kind={chapter?.doodle || "cake"}
                    className="h-8 w-8 text-[var(--walnut)]"
                  />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[var(--walnut)]">
                      Family Photo Slot ({recipe.photoCount} in manuscript)
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--walnut)]">
                      Drop photos into{" "}
                      <code className="rounded bg-[var(--paper)] px-1 py-0.5 text-[11px]">
                        public/images/cookbook/{recipe.slug}-1.jpg
                      </code>
                    </p>
                  </div>
                </div>
              </div>
            )}
          </aside>
        </section>

        {/* Ingredients + Instructions Split */}
        <section className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Ingredients Column */}
          <div className="lg:col-span-5">
            <div className="sticky top-20 rounded-[2rem] border border-[var(--ink)]/10 bg-[var(--butter)]/75 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-semibold text-[var(--ink)]">
                  Ingredients
                </h2>
                <div className="flex items-center gap-1 rounded-full bg-[var(--paper)] p-1 text-xs font-semibold">
                  {[0.5, 1, 2].map((mult) => (
                    <button
                      key={mult}
                      type="button"
                      onClick={() => setScale(mult)}
                      className={`rounded-full px-2.5 py-1 transition ${
                        scale === mult
                          ? "bg-[var(--ink)] text-[var(--paper)]"
                          : "text-[var(--walnut)] hover:text-[var(--ink)]"
                      }`}
                    >
                      {mult === 0.5 ? "½×" : `${mult}×`}
                    </button>
                  ))}
                  {hasMetricIngredients && (
                    <button
                      type="button"
                      onClick={() => setPreferMetric((m) => !m)}
                      className={`ml-1 rounded-full px-2.5 py-1 transition ${
                        preferMetric
                          ? "bg-[var(--sage)] text-[var(--paper)]"
                          : "text-[var(--walnut)] hover:text-[var(--ink)]"
                      }`}
                    >
                      {preferMetric ? "Grams" : "US"}
                    </button>
                  )}
                </div>
              </div>

              {scale !== 1 && (
                <p className="mt-3 rounded-xl bg-[#D99432]/16 px-3 py-2 text-xs text-[#85540E]">
                  Scaling tip: Pan sizes and bake times don’t scale linearly—keep
                  an eye on visual doneness cues!
                </p>
              )}

              {recipe.meta.ingredientNote && (
                <p className="font-story mt-3 text-xs italic text-[var(--walnut)]">
                  Note: {recipe.meta.ingredientNote}
                </p>
              )}

              <div className="mt-5 space-y-5">
                {groupedIngredients.map((group, gIdx) => (
                  <div key={gIdx}>
                    {group.title && (
                      <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--raspberry)]">
                        {group.title}
                      </h3>
                    )}
                    <ul className="space-y-2.5">
                      {group.items.map(({ index, item }) => {
                        const checked = Boolean(checkedIngredients[index]);
                        return (
                          <li key={index}>
                            <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  setCheckedIngredients((prev) => ({
                                    ...prev,
                                    [index]: !prev[index],
                                  }))
                                }
                                className="mt-1 h-4 w-4 shrink-0 rounded accent-[var(--sage)]"
                              />
                              <span
                                className={
                                  checked
                                    ? "text-[var(--walnut)] line-through decoration-[var(--raspberry)]/60"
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

          {/* Instructions Column */}
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-[var(--ink)]">
                Method
              </h2>
              <button
                type="button"
                onClick={() => setKitchenMode(true)}
                className="text-xs font-semibold text-[var(--raspberry)] underline underline-offset-4 hover:text-[#9E3232]"
              >
                Open big-type Kitchen Mode →
              </button>
            </div>

            <ol className="mt-6 space-y-5">
              {recipe.steps.map((step, idx) => {
                const done = Boolean(completedSteps[idx]);
                return (
                  <li
                    key={idx}
                    className={`rounded-3xl border p-5 transition ${
                      done
                        ? "border-[#4E6E58]/30 bg-[#4E6E58]/8 opacity-75"
                        : "border-[var(--ink)]/10 bg-[var(--paper)]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setCompletedSteps((prev) => ({
                            ...prev,
                            [idx]: !prev[idx],
                          }))
                        }
                        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--walnut)]"
                      >
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                            done
                              ? "bg-[var(--sage)] text-[var(--paper)]"
                              : "bg-[var(--butter)] text-[var(--ink)]"
                          }`}
                        >
                          {done ? "✓" : idx + 1}
                        </span>
                        Step {idx + 1}
                      </button>

                      <div className="flex flex-wrap gap-1.5">
                        {step.kidJob && (
                          <span className="rounded-full bg-[#D99432]/16 px-2.5 py-0.5 text-[11px] font-semibold text-[#8C5A10]">
                            Kid Job: {step.kidJob}
                          </span>
                        )}
                        {step.adultSafety && (
                          <span className="rounded-full bg-[#C84B4B]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#9F3232]">
                            Adult Heat
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="mt-3 text-base leading-7 text-[var(--ink)]/92">
                      {step.text}
                    </p>

                    {(step.sensoryCue || step.timerMinutes) && (
                      <div className="mt-4 flex flex-wrap items-center gap-2.5">
                        {step.sensoryCue && (
                          <span className="rounded-full bg-[#3B5B8A]/10 px-3 py-1 text-xs font-medium text-[#2B466E]">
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
                            className="rounded-full bg-[var(--ink)] px-3.5 py-1 text-xs font-semibold text-[var(--paper)] transition hover:bg-[var(--raspberry)]"
                          >
                            ⏱ Start {step.timerLabel || `${step.timerMinutes} min`}
                          </button>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>

            {/* Family Kitchen Memory Log */}
            <div className="mt-12 rounded-3xl border border-[var(--ink)]/10 bg-[var(--butter)]/60 p-6">
              <div className="flex items-center gap-2">
                <HeartDoodle className="h-4 w-4 text-[var(--raspberry)]" />
                <h3 className="font-display text-xl font-semibold text-[var(--ink)]">
                  Family Kitchen Memory Log
                </h3>
              </div>
              <p className="font-story mt-1 text-sm italic text-[var(--walnut)]">
                Jot down what Margot or Baby Jo said while making this (saved on
                this device).
              </p>

              <form onSubmit={saveMemory} className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={memoryDraft}
                  onChange={(e) => setMemoryDraft(e.target.value)}
                  placeholder="e.g., Margot added extra cinnamon and Daddy snuck two..."
                  className="flex-1 rounded-full border border-[var(--ink)]/15 bg-[var(--paper)] px-4 py-2 text-sm text-[var(--ink)] focus:border-[var(--raspberry)] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[var(--ink)] px-4 py-2 text-xs font-semibold text-[var(--paper)] transition hover:bg-[var(--raspberry)]"
                >
                  Save Note
                </button>
              </form>

              {memories.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {memories.map((m) => (
                    <li
                      key={m.id}
                      className="rounded-2xl bg-[var(--paper)] px-4 py-3 text-sm"
                    >
                      <span className="font-hand text-base text-[var(--raspberry)]">
                        {m.date}
                      </span>
                      <p className="font-story mt-0.5 text-[var(--ink)]">
                        {m.note}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>

        {/* Previous / Next Recipe Book Navigation */}
        <nav className="mt-16 flex flex-col justify-between gap-4 border-t border-[var(--ink)]/12 pt-8 sm:flex-row">
          {prevRecipe ? (
            <Link
              href={`/recipes/${prevRecipe.slug}`}
              className="group rounded-2xl border border-[var(--ink)]/10 bg-[var(--paper)] px-5 py-4 transition hover:border-[var(--raspberry)]/40"
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--walnut)]">
                ← Previous Recipe
              </span>
              <span className="font-display mt-1 block text-lg font-semibold group-hover:text-[var(--raspberry)]">
                {prevRecipe.title}
              </span>
            </Link>
          ) : (
            <div />
          )}

          {nextRecipe && (
            <Link
              href={`/recipes/${nextRecipe.slug}`}
              className="group rounded-2xl border border-[var(--ink)]/10 bg-[var(--paper)] px-5 py-4 text-right transition hover:border-[var(--raspberry)]/40"
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--walnut)]">
                Next Recipe →
              </span>
              <span className="font-display mt-1 block text-lg font-semibold group-hover:text-[var(--raspberry)]">
                {nextRecipe.title}
              </span>
            </Link>
          )}
        </nav>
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
    <div className="fixed right-4 bottom-4 left-4 z-40 mx-auto flex max-w-3xl flex-wrap justify-center gap-2.5">
      {timers.map((timer) => (
        <div
          key={timer.id}
          className={`flex items-center gap-3 rounded-full border px-4 py-2.5 text-sm shadow-xl backdrop-blur-md ${
            timer.finished
              ? "border-[#C84B4B] bg-[#C84B4B] text-[#FAF6EE]"
              : timer.locked
                ? "border-[#D99432] bg-[#261E1A] text-[#FAF6EE]"
                : "border-white/15 bg-[#261E1A]/95 text-[#FAF6EE]"
          }`}
        >
          <span className="font-semibold">
            {timer.locked && !timer.finished ? "🔒 " : "⏱ "}
            {timer.label}
          </span>
          <span className="tabular-nums font-mono text-base font-bold text-[#F5C16C]">
            {timer.finished ? "DONE!" : formatClock(timer.remainingSeconds)}
          </span>
          {!timer.finished && (
            <button
              type="button"
              onClick={() => onToggle(timer.id)}
              className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold hover:bg-white/25"
            >
              {timer.running ? "Pause" : "Resume"}
            </button>
          )}
          <button
            type="button"
            onClick={() => onAddMinute(timer.id)}
            className="rounded-full bg-white/15 px-2 py-0.5 text-xs font-semibold hover:bg-white/25"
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
