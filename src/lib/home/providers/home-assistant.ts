import {
  Accessory,
  AccessoryUpdatePayload,
  HomeBridgeProvider,
  HomeSnapshot,
} from "../types";

/**
 * Adapter for Home Assistant REST API.
 * Home Assistant pairs bidirectionally with Apple HomeKit via the HomeKit Bridge
 * and HomeKit Device integrations, making it ideal for driving a custom web
 * Apple Home View alongside native iOS Home.app.
 *
 * Required env vars:
 * - HOME_ASSISTANT_URL (e.g. http://homeassistant.local:8123)
 * - HOME_ASSISTANT_TOKEN (Long-Lived Access Token)
 */
export class HomeAssistantProvider implements HomeBridgeProvider {
  readonly kind = "home-assistant" as const;

  private get config(): { baseUrl: string; token: string } {
    const baseUrl = process.env.HOME_ASSISTANT_URL?.replace(/\/$/, "");
    const token = process.env.HOME_ASSISTANT_TOKEN;
    if (!baseUrl || !token) {
      throw new Error(
        "HOME_ASSISTANT_URL and HOME_ASSISTANT_TOKEN must be configured",
      );
    }
    return { baseUrl, token };
  }

  async getSnapshot(): Promise<HomeSnapshot> {
    const { baseUrl, token } = this.config;
    const res = await fetch(`${baseUrl}/api/states`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`Home Assistant fetch failed (${res.status})`);
    }

    const entities = (await res.json()) as Array<{
      entity_id: string;
      state: string;
      attributes: Record<string, unknown>;
    }>;

    const supportedDomains = new Set([
      "light",
      "switch",
      "lock",
      "climate",
      "sensor",
      "media_player",
    ]);

    const accessories: Accessory[] = entities
      .filter((e) => supportedDomains.has(e.entity_id.split(".")[0]))
      .map((entity) => {
        const domain = entity.entity_id.split(".")[0];
        const friendlyName =
          (entity.attributes.friendly_name as string | undefined) ||
          entity.entity_id;

        return {
          id: entity.entity_id,
          name: friendlyName,
          roomId: "default",
          category: mapDomain(domain),
          reachable: entity.state !== "unavailable",
          state: {
            on:
              domain === "light" || domain === "switch"
                ? entity.state === "on"
                : undefined,
            brightness:
              typeof entity.attributes.brightness === "number"
                ? Math.round((entity.attributes.brightness / 255) * 100)
                : undefined,
            locked: domain === "lock" ? entity.state === "locked" : undefined,
            currentTempF:
              typeof entity.attributes.current_temperature === "number"
                ? entity.attributes.current_temperature
                : undefined,
            targetTempF:
              typeof entity.attributes.temperature === "number"
                ? entity.attributes.temperature
                : undefined,
            playing:
              domain === "media_player" ? entity.state === "playing" : undefined,
          },
        };
      });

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
    const { baseUrl, token } = this.config;
    const domain = id.split(".")[0];

    let service = "toggle";
    const payload: Record<string, unknown> = { entity_id: id };

    if (domain === "light" || domain === "switch") {
      service = patch.on ? "turn_on" : "turn_off";
      if (patch.on && typeof patch.brightness === "number") {
        payload.brightness_pct = patch.brightness;
      }
    } else if (domain === "lock") {
      service = patch.locked ? "lock" : "unlock";
    } else if (domain === "climate" && typeof patch.targetTempF === "number") {
      service = "set_temperature";
      payload.temperature = patch.targetTempF;
    }

    const res = await fetch(`${baseUrl}/api/services/${domain}/${service}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(`Home Assistant service call failed (${res.status})`);
    }

    const snapshot = await this.getSnapshot();
    const updated = snapshot.accessories.find((a) => a.id === id);
    if (!updated) {
      throw new Error(`Entity "${id}" not found after update`);
    }
    return updated;
  }

  async activateScene(sceneId: string): Promise<HomeSnapshot> {
    const { baseUrl, token } = this.config;
    await fetch(`${baseUrl}/api/services/scene/turn_on`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ entity_id: sceneId }),
    });
    return this.getSnapshot();
  }
}

function mapDomain(domain: string): Accessory["category"] {
  switch (domain) {
    case "light":
      return "light";
    case "lock":
      return "lock";
    case "climate":
      return "thermostat";
    case "sensor":
      return "sensor";
    case "media_player":
      return "speaker";
    default:
      return "switch";
  }
}
