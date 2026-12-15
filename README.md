# Margot and Jo

A web-based **Apple Home View** experience built with Next.js (App Router), TypeScript, and Tailwind CSS.

Because Apple HomeKit does not expose a direct public cloud API to web browsers, **Margot and Jo** pairs a tactile Apple Home–inspired web UI with a server-side **Home Bridge Provider** layer (`src/lib/home/`) so credentials stay on the server while your browser interacts with rooms, scenes, and accessories.

## Getting Started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Out of the box, `HOME_BRIDGE_PROVIDER="mock"` loads an interactive simulated home with rooms, scenes, dimmable lights, locks, speakers, and climate controls.

## Connecting to Real Apple Home / Smart Home Devices

Switch `HOME_BRIDGE_PROVIDER` in `.env.local` when you are ready to connect live hardware:

1. **Home Assistant (`home-assistant`)** — Pair your HomeKit / Matter devices with Home Assistant (and expose them back to Apple's native Home app via *HomeKit Bridge*), then set `HOME_ASSISTANT_URL` and `HOME_ASSISTANT_TOKEN`.
2. **Homebridge (`homebridge`)** — Connect directly to `homebridge-config-ui-x`'s REST API (`HOMEBRIDGE_URL`, `HOMEBRIDGE_USERNAME`, `HOMEBRIDGE_PASSWORD`) to read and control HAP accessories over HTTP.

## Project Structure

- `src/lib/home/types.ts` — Unified Home View domain model (`Room`, `Accessory`, `Scene`, `HomeSnapshot`)
- `src/lib/home/providers/` — Pluggable adapters (`mock.ts`, `homebridge.ts`, `home-assistant.ts`)
- `src/app/api/home/` — Server API routes for fetching home snapshots, toggling/updating accessories, and running scenes
- `src/components/home-dashboard.tsx` — Interactive Apple Home–inspired web view
