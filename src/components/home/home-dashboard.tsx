"use client";

import { useState } from "react";
import type {
  Accessory,
  AccessoryUpdatePayload,
  HomeSnapshot,
} from "@/lib/home/types";

interface HomeDashboardProps {
  initialSnapshot: HomeSnapshot;
  staticMode?: boolean;
}

export function HomeDashboard({
  initialSnapshot,
  staticMode = false,
}: HomeDashboardProps) {
  const [snapshot, setSnapshot] = useState<HomeSnapshot>(initialSnapshot);
  const [selectedRoomId, setSelectedRoomId] = useState<string>("all");
  const [pendingIds, setPendingIds] = useState<Record<string, boolean>>({});

  const lightsOnCount = snapshot.accessories.filter(
    (a) => a.category === "light" && a.state.on,
  ).length;
  const locks = snapshot.accessories.filter((a) => a.category === "lock");
  const allLocked =
    locks.length > 0 && locks.every((a) => Boolean(a.state.locked));
  const thermostat = snapshot.accessories.find(
    (a) => a.category === "thermostat",
  );

  const visibleAccessories =
    selectedRoomId === "all"
      ? snapshot.accessories
      : snapshot.accessories.filter((a) => a.roomId === selectedRoomId);

  async function updateAccessory(
    accessory: Accessory,
    patch: AccessoryUpdatePayload,
  ) {
    const resolvedPatch: AccessoryUpdatePayload =
      accessory.category === "light" &&
      typeof patch.brightness === "number" &&
      patch.on === undefined
        ? { ...patch, on: patch.brightness > 0 }
        : patch;

    setSnapshot((prev) => ({
      ...prev,
      accessories: prev.accessories.map((item) =>
        item.id === accessory.id
          ? { ...item, state: { ...item.state, ...resolvedPatch } }
          : item,
      ),
    }));

    if (staticMode) {
      return;
    }

    setPendingIds((prev) => ({ ...prev, [accessory.id]: true }));
    try {
      const res = await fetch(
        `/api/home/accessories/${encodeURIComponent(accessory.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        },
      );
      if (res.ok) {
        const updated = (await res.json()) as Accessory;
        setSnapshot((prev) => ({
          ...prev,
          accessories: prev.accessories.map((item) =>
            item.id === updated.id ? updated : item,
          ),
        }));
      }
    } finally {
      setPendingIds((prev) => ({ ...prev, [accessory.id]: false }));
    }
  }

  async function triggerScene(sceneId: string) {
    if (staticMode) {
      setSnapshot((prev) => {
        const scene = prev.scenes.find((item) => item.id === sceneId);
        if (!scene) return prev;
        const patchById = new Map(
          scene.actions.map((action) => [action.accessoryId, action.state]),
        );
        return {
          ...prev,
          accessories: prev.accessories.map((item) => {
            const patch = patchById.get(item.id);
            return patch ? { ...item, state: { ...item.state, ...patch } } : item;
          }),
        };
      });
      return;
    }

    setPendingIds((prev) => ({ ...prev, [sceneId]: true }));
    try {
      const res = await fetch(
        `/api/home/scenes/${encodeURIComponent(sceneId)}`,
        { method: "POST" },
      );
      if (res.ok) {
        const nextSnapshot = (await res.json()) as HomeSnapshot;
        setSnapshot(nextSnapshot);
      }
    } finally {
      setPendingIds((prev) => ({ ...prev, [sceneId]: false }));
    }
  }

  function roomName(roomId: string) {
    return snapshot.rooms.find((r) => r.id === roomId)?.name ?? "Home";
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-stone-950 via-neutral-900 to-stone-900 text-stone-100">
      <div className="mx-auto max-w-5xl px-6 py-10 sm:py-14">
        {/* Header */}
        <header className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-stone-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Bridge: {snapshot.provider}
            </div>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              {snapshot.homeName}
            </h1>
          </div>

          {/* Apple Home-style Summary Pills */}
          <div className="flex flex-wrap gap-2.5">
            {thermostat && (
              <div className="rounded-full border border-white/10 bg-white/8 px-4 py-2 text-xs font-medium backdrop-blur-md">
                Climate{" "}
                <span className="text-amber-300">
                  {thermostat.state.currentTempF ?? "--"}°F
                </span>
              </div>
            )}
            <div className="rounded-full border border-white/10 bg-white/8 px-4 py-2 text-xs font-medium backdrop-blur-md">
              Lights{" "}
              <span className="text-amber-300">
                {lightsOnCount === 0 ? "All Off" : `${lightsOnCount} On`}
              </span>
            </div>
            {locks.length > 0 && (
              <div className="rounded-full border border-white/10 bg-white/8 px-4 py-2 text-xs font-medium backdrop-blur-md">
                Security{" "}
                <span
                  className={
                    allLocked ? "text-emerald-300" : "text-orange-300"
                  }
                >
                  {allLocked ? "Locked" : "Unlocked"}
                </span>
              </div>
            )}
          </div>
        </header>

        {/* Scenes */}
        {snapshot.scenes.length > 0 && (
          <section className="mt-10">
            <h2 className="text-xs font-semibold tracking-wider text-stone-400 uppercase">
              Scenes
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {snapshot.scenes.map((scene) => (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => triggerScene(scene.id)}
                  disabled={Boolean(pendingIds[scene.id])}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/7 px-4 py-3.5 text-left transition hover:bg-white/12 active:scale-[0.99] disabled:opacity-60"
                >
                  <span className="text-sm font-medium">{scene.name}</span>
                  <span className="text-xs text-stone-400">Run</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Room Filter Tabs */}
        <nav className="mt-10 flex flex-wrap gap-2" aria-label="Rooms">
          <button
            type="button"
            onClick={() => setSelectedRoomId("all")}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
              selectedRoomId === "all"
                ? "bg-white text-stone-950"
                : "bg-white/7 text-stone-300 hover:bg-white/12"
            }`}
          >
            All Rooms
          </button>
          {snapshot.rooms.map((room) => (
            <button
              key={room.id}
              type="button"
              onClick={() => setSelectedRoomId(room.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                selectedRoomId === room.id
                  ? "bg-white text-stone-950"
                  : "bg-white/7 text-stone-300 hover:bg-white/12"
              }`}
            >
              {room.name}
            </button>
          ))}
        </nav>

        {/* Accessories Grid */}
        <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleAccessories.map((accessory) => (
            <AccessoryTile
              key={accessory.id}
              accessory={accessory}
              roomLabel={roomName(accessory.roomId)}
              pending={Boolean(pendingIds[accessory.id])}
              onUpdate={(patch) => updateAccessory(accessory, patch)}
            />
          ))}
        </section>
      </div>
    </main>
  );
}

function AccessoryTile({
  accessory,
  roomLabel,
  pending,
  onUpdate,
}: {
  accessory: Accessory;
  roomLabel: string;
  pending: boolean;
  onUpdate: (patch: AccessoryUpdatePayload) => void;
}) {
  const isActive =
    (accessory.category === "light" && Boolean(accessory.state.on)) ||
    (accessory.category === "switch" && Boolean(accessory.state.on)) ||
    (accessory.category === "lock" && !accessory.state.locked) ||
    (accessory.category === "speaker" && Boolean(accessory.state.playing));

  function handlePrimaryTap() {
    if (accessory.category === "light" || accessory.category === "switch") {
      onUpdate({ on: !accessory.state.on });
    } else if (accessory.category === "lock") {
      onUpdate({ locked: !accessory.state.locked });
    } else if (accessory.category === "speaker") {
      onUpdate({ playing: !accessory.state.playing });
    }
  }

  const interactive =
    accessory.category === "light" ||
    accessory.category === "switch" ||
    accessory.category === "lock" ||
    accessory.category === "speaker";

  return (
    <div
      className={`flex flex-col justify-between rounded-3xl border p-5 transition ${
        isActive
          ? "border-amber-200/40 bg-amber-50/95 text-stone-950 shadow-lg shadow-amber-500/10"
          : "border-white/10 bg-white/7 text-stone-100 backdrop-blur-md"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p
            className={`text-xs font-medium ${
              isActive ? "text-stone-600" : "text-stone-400"
            }`}
          >
            {roomLabel}
          </p>
          <h3 className="mt-0.5 text-base font-semibold">{accessory.name}</h3>
        </div>

        {interactive && (
          <button
            type="button"
            disabled={pending}
            onClick={handlePrimaryTap}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              isActive
                ? "bg-stone-950 text-white hover:bg-stone-800"
                : "bg-white/12 text-stone-200 hover:bg-white/20"
            }`}
          >
            {formatStatus(accessory)}
          </button>
        )}
      </div>

      {/* Category-specific secondary controls */}
      <div className="mt-5">
        {accessory.category === "light" && (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs opacity-75">
              <span>Brightness</span>
              <span>
                {accessory.state.on ? `${accessory.state.brightness ?? 100}%` : "Off"}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={accessory.state.on ? (accessory.state.brightness ?? 100) : 0}
              onChange={(e) =>
                onUpdate({ brightness: Number(e.target.value), on: Number(e.target.value) > 0 })
              }
              className="w-full accent-amber-500"
            />
          </div>
        )}

        {accessory.category === "thermostat" && (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-semibold">
                {accessory.state.currentTempF ?? "--"}°F
              </p>
              <p className="text-xs opacity-70">
                Target {accessory.state.targetTempF ?? "--"}°F
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  onUpdate({
                    targetTempF: (accessory.state.targetTempF ?? 70) - 1,
                  })
                }
                className="h-8 w-8 rounded-full bg-white/12 text-sm font-semibold hover:bg-white/20"
              >
                -
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdate({
                    targetTempF: (accessory.state.targetTempF ?? 70) + 1,
                  })
                }
                className="h-8 w-8 rounded-full bg-white/12 text-sm font-semibold hover:bg-white/20"
              >
                +
              </button>
            </div>
          </div>
        )}

        {accessory.category === "sensor" && (
          <p className="text-sm opacity-80">
            {accessory.state.currentTempF ?? "--"}°F ·{" "}
            {accessory.state.humidityPercent ?? "--"}% humidity
          </p>
        )}

        {accessory.category === "lock" && (
          <p className="text-xs opacity-75">
            {accessory.state.locked ? "Secured" : "Tap to lock"}
          </p>
        )}

        {accessory.category === "speaker" && (
          <p className="text-xs opacity-75">
            {accessory.state.playing
              ? `Playing · ${accessory.state.trackTitle ?? "Audio"}`
              : "Paused"}
          </p>
        )}
      </div>
    </div>
  );
}

function formatStatus(accessory: Accessory): string {
  switch (accessory.category) {
    case "light":
    case "switch":
      return accessory.state.on ? "On" : "Off";
    case "lock":
      return accessory.state.locked ? "Locked" : "Unlocked";
    case "speaker":
      return accessory.state.playing ? "Playing" : "Paused";
    default:
      return "";
  }
}
