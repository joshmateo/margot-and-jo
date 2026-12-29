import {
  Accessory,
  AccessoryUpdatePayload,
  HomeBridgeProvider,
  HomeSnapshot,
  Room,
  Scene,
} from "../types";

const INITIAL_ROOMS: Room[] = [
  { id: "living-room", name: "Living Room" },
  { id: "kitchen", name: "Kitchen" },
  { id: "bedroom", name: "Bedroom" },
  { id: "entryway", name: "Entryway" },
];

const INITIAL_ACCESSORIES: Accessory[] = [
  {
    id: "acc-sofa-lamp",
    name: "Sofa Lamp",
    roomId: "living-room",
    category: "light",
    reachable: true,
    state: { on: true, brightness: 75 },
  },
  {
    id: "acc-pendant-lights",
    name: "Island Pendants",
    roomId: "kitchen",
    category: "light",
    reachable: true,
    state: { on: true, brightness: 90 },
  },
  {
    id: "acc-thermostat",
    name: "Hallway Thermostat",
    roomId: "living-room",
    category: "thermostat",
    reachable: true,
    state: {
      currentTempF: 71,
      targetTempF: 70,
      hvacMode: "auto",
      humidityPercent: 46,
    },
  },
  {
    id: "acc-front-door",
    name: "Front Door",
    roomId: "entryway",
    category: "lock",
    reachable: true,
    state: { locked: true },
  },
  {
    id: "acc-bedroom-sconce",
    name: "Bedside Sconces",
    roomId: "bedroom",
    category: "light",
    reachable: true,
    state: { on: false, brightness: 35 },
  },
  {
    id: "acc-homepod-living",
    name: "Living Room Speaker",
    roomId: "living-room",
    category: "speaker",
    reachable: true,
    state: { playing: false, trackTitle: "Evening Jazz" },
  },
  {
    id: "acc-bedroom-sensor",
    name: "Air Sensor",
    roomId: "bedroom",
    category: "sensor",
    reachable: true,
    state: { currentTempF: 68, humidityPercent: 49 },
  },
];

const INITIAL_SCENES: Scene[] = [
  {
    id: "scene-good-morning",
    name: "Good Morning",
    icon: "sunrise",
    actions: [
      { accessoryId: "acc-sofa-lamp", state: { on: true, brightness: 85 } },
      { accessoryId: "acc-pendant-lights", state: { on: true, brightness: 100 } },
      { accessoryId: "acc-bedroom-sconce", state: { on: true, brightness: 60 } },
      { accessoryId: "acc-thermostat", state: { targetTempF: 71 } },
    ],
  },
  {
    id: "scene-evening",
    name: "Cozy Evening",
    icon: "moon",
    actions: [
      { accessoryId: "acc-sofa-lamp", state: { on: true, brightness: 45 } },
      { accessoryId: "acc-pendant-lights", state: { on: true, brightness: 35 } },
      { accessoryId: "acc-bedroom-sconce", state: { on: true, brightness: 25 } },
      { accessoryId: "acc-front-door", state: { locked: true } },
    ],
  },
  {
    id: "scene-good-night",
    name: "Good Night",
    icon: "sparkles",
    actions: [
      { accessoryId: "acc-sofa-lamp", state: { on: false } },
      { accessoryId: "acc-pendant-lights", state: { on: false } },
      { accessoryId: "acc-bedroom-sconce", state: { on: false } },
      { accessoryId: "acc-homepod-living", state: { playing: false } },
      { accessoryId: "acc-front-door", state: { locked: true } },
      { accessoryId: "acc-thermostat", state: { targetTempF: 67 } },
    ],
  },
];

interface MockStore {
  accessories: Accessory[];
}

const globalForHome = globalThis as unknown as { __margotJoHomeStore?: MockStore };

function getStore(): MockStore {
  if (!globalForHome.__margotJoHomeStore) {
    globalForHome.__margotJoHomeStore = {
      accessories: structuredClone(INITIAL_ACCESSORIES),
    };
  }
  return globalForHome.__margotJoHomeStore;
}

export function getStaticMockSnapshot(): HomeSnapshot {
  return {
    homeName: "Margot & Jo",
    provider: "mock",
    updatedAt: "2026-01-01T00:00:00.000Z",
    rooms: INITIAL_ROOMS,
    accessories: structuredClone(INITIAL_ACCESSORIES),
    scenes: INITIAL_SCENES,
  };
}

export class MockHomeProvider implements HomeBridgeProvider {
  readonly kind = "mock" as const;

  async getSnapshot(): Promise<HomeSnapshot> {
    const store = getStore();
    return {
      homeName: process.env.HOME_NAME || "Margot & Jo",
      provider: this.kind,
      updatedAt: new Date().toISOString(),
      rooms: INITIAL_ROOMS,
      accessories: store.accessories,
      scenes: INITIAL_SCENES,
    };
  }

  async updateAccessory(
    id: string,
    patch: AccessoryUpdatePayload,
  ): Promise<Accessory> {
    const store = getStore();
    const index = store.accessories.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new Error(`Accessory "${id}" not found`);
    }

    const current = store.accessories[index];
    const nextState = { ...current.state, ...patch };

    if (
      current.category === "light" &&
      typeof patch.brightness === "number" &&
      patch.on === undefined
    ) {
      nextState.on = patch.brightness > 0;
    }

    const updated: Accessory = {
      ...current,
      state: nextState,
    };
    store.accessories[index] = updated;
    return updated;
  }

  async activateScene(sceneId: string): Promise<HomeSnapshot> {
    const scene = INITIAL_SCENES.find((item) => item.id === sceneId);
    if (!scene) {
      throw new Error(`Scene "${sceneId}" not found`);
    }

    for (const action of scene.actions) {
      await this.updateAccessory(action.accessoryId, action.state);
    }

    return this.getSnapshot();
  }
}
