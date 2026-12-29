# Margot & Jo (`Batter Together`) — Engineering & Design Rules

This repository powers **Batter Together: From First Whisks to Five Years Old** (an interactive family digital cookbook at `/`) and the optional **Apple Home View** smart-kitchen companion at `/home`.

- **Live Production URL:** https://margotandjo.com

---

## 1. Repository Architecture

```text
.github/
  masthead-dark.svg          # Adaptive README masthead (Cast Iron)
  masthead-light.svg         # Adaptive README masthead (Warm Flour)
  workflows/
    ci.yml                   # Lint + production build on every push & PR
    deploy-pages.yml         # Static export build & GitHub Pages deployment
    sync-cookbook.yml        # Nightly Google Doc -> cookbook.json PR sync
  dependabot.yml             # Weekly npm & GitHub Actions updates
scripts/
  build-pages.mjs            # Static export helper for GitHub Pages (./out)
  sync-cookbook.mjs          # Zero-dependency Google Doc -> JSON compiler
src/
  app/
    page.tsx                 # Batter Together editorial cover & index (/)
    recipes/[slug]/page.tsx  # 32 statically prerendered recipe spreads
    home/page.tsx            # Apple Home View companion (/home)
    api/home/**              # Server-side Homebridge / Home Assistant API
    manifest.ts              # iPad Home Screen PWA manifest
  components/
    cookbook/                # Editorial book, motifs, doodles, Kitchen Mode
    home/                    # Apple Home View dashboard UI
  content/
    cookbook.json            # Generated from Google Doc (do not hand-edit)
    overrides.json           # Digital-only recipe overrides preserved on sync
  lib/
    cookbook/                # Types, fraction scaling, crew & cultural glossary
    home/                    # Pluggable mock / homebridge / home-assistant adapters
public/
  images/proofs/             # Megan Jo portraits extracted from print proofs
  images/cookbook/           # Drop-in folder for per-recipe photos (<slug>-1.jpg)
```

---

## 2. Content & Google Doc Sync Discipline
- **Single Source of Truth:** Recipe prose, family notes (*Margot's Note*, *LaoLao's Note*, *Bubbee's Note*), ingredients, and instructions live in the **Batter Together** Google Doc and compile into `src/content/cookbook.json` via `npm run sync` (locally) or `.github/workflows/sync-cookbook.yml` (nightly at 10:00 PM PT).
- **Never Hand-Edit `src/content/cookbook.json`:** Put persistent digital-only metadata tweaks (e.g., custom `kidLevel`, `messLevel`, extra captions) in `src/content/overrides.json` so nightly syncs preserve them automatically.

---

## 3. Design System ("Swiss Broadsheet × Print-Proof Pastel")
- **Layout & Geometry:** Strict 12-column Swiss broadsheet grid (`max-width: 1440px`), `1px` hairline rules (`var(--rule)`), `0px` crisp architectural edges on controls and ledgers, `62ch` reading measure, and tabular numerals (`tabular-nums`).
- **Print-Proof Pastel Tokens (`src/app/globals.css`):** Pure Porcelain (`#FFFFFF`), KitchenAid Blue gingham (`#D0E8EF`), Strawberry Milk gingham (`#F7DCE1`), Frosting Blush (`#FADFDF`), Ribbon Rose (`#F3B7BB` / `#B23F61`), Robin's-Egg Blue (`#A6D7DF` for *Margot's Note*), Matcha Mint (`#D8E8DC` for *LaoLao's Note*), Soft Lavender (`#E8E3F4` for *Bubbee's Note*), Periwinkle Lavender (`#B8B0CD` / `#5E537D`), and Cast Iron Slate (`#151417` for Kitchen Mode).
- **Typography (`src/app/layout.tsx`):** `IBM Plex Sans` (Swiss display/UI), `IBM Plex Mono` (indices, timers, metadata), `EB Garamond` + `Noto Serif TC` (stories, instructions, Traditional Chinese characters `肉松`, `燙麵`, `姥姥`), and `Caveat` + `Patrick Hand` (handwritten family notes).

---

## 4. Verification Before Push
Always run:
```bash
npm run lint
npm run build
```
Confirm all 40 routes compile with zero TypeScript or Next.js warnings before committing.
