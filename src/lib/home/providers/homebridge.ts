import {
  Accessory,
  AccessoryUpdatePayload,
  HomeBridgeProvider,
  HomeSnapshot,
} from "../types";

/**
 * Adapter for Homebridge (`homebridge-config-ui-x` REST API).
 * Exposes HAP / HomeKit accessories over HTTP so Margot & Jo can read and
 * control devices paired with your local Homebridge instance.
 *
 * Required env vars:
 * - HOMEBRIDGE_URL (e.g. http://homebridge.local:8581)
 * - HOMEBRIDGE_USERNAME
 * - HOMEBRIDGE_PASSWORD
 */
export class HomebridgeProvider implements HomeBridgeProvider {
  readonly kind = "homebridge" as const;

  private get baseUrl(): string {
    const url = process.env.HOMEBRIDGE_URL;
    if (!url) {
      throw new Error("HOMEBRIDGE_URL is not configured");
    }
    return url.replace(/\/$/, "");
  }

  private async authenticate(): Promise<string> {
    const res = await fetch(`${this.baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: process.env.HOMEBRIDGE_USERNAME,
        password: process.env.HOMEBRIDGE_PASSWORD,
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`Homebridge auth failed (${res.status})`);
    }
    const data = (await res.json()) as { access_token: string };
    return data.access_token;
  }

  async getSnapshot(): Promise<HomeSnapshot> {
    const token = await this.authenticate();
    const res = await fetch(`${this.baseUrl}/api/accessories`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch Homebridge accessories (${res.status})`);
    }

    const raw = (await res.json()) as Array<{
      uniqueId: string;
      serviceName: string;
      type: string;
      values?: Record<string, unknown>;
      instance?: { name?: string };
    }>;

    const accessories: Accessory[] = raw.map((item) => ({
      id: item.uniqueId,
      name: item.serviceName,
      roomId: "default",
      category: mapHomebridgeType(item.type),
      reachable: true,
      state: {
        on: Boolean(item.values?.On),
        brightness:
          typeof item.values?.Brightness === "number"
            ? item.values.Brightness
            : undefined,
        locked:
          typeof item.values?.LockCurrentState === "number"
            ? item.values.LockCurrentState === 1
            : undefined,
      },
    }));

    return {
      homeName: process.env.HOME_NAME || "Margot & Jo",
      provider: this.kind,
      updatedAt: new Date().toISOString(),
      rooms: [{ id: "default", name: "Home" }],
      accessories,
      scenes: [],
    };
  }

  async updateAccessory(
    id: string,
    patch: AccessoryUpdatePayload,
  ): Promise<Accessory> {
    const token = await this.authenticate();
    const characteristicType =
      patch.on !== undefined
        ? "On"
        : patch.brightness !== undefined
          ? "Brightness"
          : patch.locked !== undefined
            ? "LockTargetState"
            : null;

    if (!characteristicType) {
      throw new Error("Unsupported characteristic update for Homebridge");
    }

    const value =
      patch.on !== undefined
        ? patch.on
        : patch.brightness !== undefined
          ? patch.brightness
          : patch.locked
            ? 1
            : 0;

    const res = await fetch(`${this.baseUrl}/api/accessories/${id}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ characteristicType, value }),
    });

    if (!res.ok) {
      throw new Error(`Homebridge update failed (${res.status})`);
    }

    const snapshot = await this.getSnapshot();
    const updated = snapshot.accessories.find((a) => a.id === id);
    if (!updated) {
      throw new Error(`Accessory "${id}" not found after update`);
    }
    return updated;
  }

  async activateScene(): Promise<HomeSnapshot> {
    return this.getSnapshot();
  }
}

function mapHomebridgeType(type: string): Accessory["category"] {
  switch (type) {
    case "Lightbulb":
      return "light";
    case "LockMechanism":
      return "lock";
    case "Thermostat":
      return "thermostat";
    case "TemperatureSensor":
    case "HumiditySensor":
      return "sensor";
    case "Speaker":
    case "SmartSpeaker":
      return "speaker";
    default:
      return "switch";
  }
}
