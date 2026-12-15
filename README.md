# Margot and Jo — *Batter Together* Digital Cookbook & Home View

An interactive family digital cookbook for **Batter Together: From First Whisks to Five Years Old: Growing Up in the Kitchen**, paired with an optional Apple Home View smart-kitchen companion at `/home`.

Built with **Next.js 16 (App Router)**, **TypeScript**, and **Tailwind CSS v4**.

## Highlights

- **7 Chapters & 32 Family Recipes** (`src/content/cookbook.json`) blending Taiwanese roots (*LaoLao's Kitchen*) and Jewish traditions (*Cooking with Bubbee*), plus the full Introduction and bilingual Acknowledgements (`姥姥（媽媽）` & Margot's Acknowledgements).
- **Story Mode vs. Kitchen Mode:** Read family headnotes and multi-voice marginalia (*Margot's Note*, *LaoLao's Note*, *Bubbee's Note*) in Story Mode, then tap **Enter Kitchen Mode** for big-type step focus, **Screen Wake Lock**, **Read Step Aloud**, **Cast Iron Dark / Warm Flour Light** toggle, and a persistent **Multi-Timer Dock**.
- **Making Cooking Fun:** **Kid Job Badges**, **Adult Heat Safety Checks**, **Bubbee's "Bake by Look" Sensory Cues**, smart fraction scaling (`½× / 1× / 2×`) + `US / Grams` toggle, a **"What Should We Bake?"** picker with **Surprise Us!**, and a device-local **Family Kitchen Memory Log**.
- **Smart Kitchen / Home View (`/home`):** Pluggable Home Bridge provider (`mock`, `homebridge`, `home-assistant`) in `src/lib/home/`.

## Getting Started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the **Batter Together** cookbook, or [http://localhost:3000/home](http://localhost:3000/home) for the Apple Home View.

## Adding Family Photos

Drop exported Google Doc photos or Megan Jo's originals into `public/images/cookbook/` named by recipe slug (for example `piggy-sweet-bean-buns-1.jpg`).
