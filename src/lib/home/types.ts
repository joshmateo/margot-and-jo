export type BridgeProviderKind = "mock" | "homebridge" | "home-assistant";

export type AccessoryCategory =
  | "light"
  | "switch"
  | "lock"
  | "thermostat"
  | "sensor"
  | "speaker";

export interface Room {
  id: string;
  name: string;
}

export interface AccessoryState {
  on?: boolean;
  brightness?: number; // 0 - 100
  locked?: boolean;
  currentTempF?: number;
  targetTempF?: number;
  hvacMode?: "off" | "heat" | "cool" | "auto";
  humidityPercent?: number;
  playing?: boolean;
  trackTitle?: string;
}

export interface Accessory {
  id: string;
  name: string;
  roomId: string;
  category: AccessoryCategory;
  reachable: boolean;
  state: AccessoryState;
}

export interface SceneAction {
  accessoryId: string;
  state: Partial<AccessoryState>;
}

export interface Scene {
  id: string;
  name: string;
  icon: string;
  actions: SceneAction[];
}

export interface HomeSnapshot {
  homeName: string;
  provider: BridgeProviderKind;
  updatedAt: string;
  rooms: Room[];
  accessories: Accessory[];
  scenes: Scene[];
}

export type AccessoryUpdatePayload = Partial<AccessoryState>;

export interface HomeBridgeProvider {
  readonly kind: BridgeProviderKind;
  getSnapshot(): Promise<HomeSnapshot>;
  updateAccessory(id: string, patch: AccessoryUpdatePayload): Promise<Accessory>;
  activateScene(sceneId: string): Promise<HomeSnapshot>;
}
