import { BridgeProviderKind, HomeBridgeProvider } from "./types";
import { HomeAssistantProvider } from "./providers/home-assistant";
import { HomebridgeProvider } from "./providers/homebridge";
import { MockHomeProvider } from "./providers/mock";

const mockProvider = new MockHomeProvider();
const homebridgeProvider = new HomebridgeProvider();
const homeAssistantProvider = new HomeAssistantProvider();

export function getHomeProvider(): HomeBridgeProvider {
  const configured = (process.env.HOME_BRIDGE_PROVIDER ||
    "mock") as BridgeProviderKind;

  switch (configured) {
    case "homebridge":
      return homebridgeProvider;
    case "home-assistant":
      return homeAssistantProvider;
    case "mock":
    default:
      return mockProvider;
  }
}

export * from "./types";
