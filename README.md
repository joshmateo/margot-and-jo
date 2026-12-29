<a href="src/content/cookbook.json">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/masthead-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="./.github/masthead-light.svg">
    <img alt="Batter Together · Margot & Jo Interactive Digital Cookbook blending Taiwanese and Jewish family roots." src="./.github/masthead-dark.svg" width="100%">
  </picture>
</a>

<p align="right">
  <a href="https://margotandjo.com"><kbd>Live Site ↗</kbd></a>&nbsp;
  <a href="src/content/cookbook.json"><kbd>32 Recipes JSON ↗</kbd></a>&nbsp;
  <a href="src/components/cookbook/recipe-view.tsx"><kbd>Kitchen Mode ↗</kbd></a>&nbsp;
  <a href="src/app/home/page.tsx"><kbd>Apple Home View ↗</kbd></a>&nbsp;
  <a href="src/app/manifest.ts"><kbd>iPad PWA ↗</kbd></a>
</p>

---

<sub><samp>01 / OVERVIEW</samp></sub>

Source repository for **Margot &amp; Jo** ([`margotandjo.com`](https://margotandjo.com)), home to ***Batter Together: From First Whisks to Five Years Old*** — an interactive family digital cookbook blending Taiwanese heritage (*LaoLao’s Kitchen*) and Jewish traditions (*Cooking with Bubbee*), paired with an optional **Apple Home View** smart-kitchen companion at `/home`.

Built with **Next.js 16 (App Router)**, **TypeScript**, and **Tailwind CSS v4**, every recipe separates **Story Mode** (editorial family headnotes and handwritten marginalia) from **Kitchen Mode** (hands-free counter ergonomics, wake lock, timers, and Kid Jobs).

<table width="100%">
  <tr>
    <td width="33%" valign="top">
      <sub><samp>STAGE 01 · MANUSCRIPT</samp></sub><br>
      <strong>Structured Family Archive</strong><br>
      <sub><a href="src/content/cookbook.json"><code>src/content/cookbook.json</code></a> stores all 7 chapters, 32 recipes, 25 voice notes, parsed fractions, timers, and bilingual dedications.</sub>
    </td>
    <td width="34%" valign="top">
      <sub><samp>STAGE 02 · EDITORIAL BOOK</samp></sub><br>
      <strong>Sunlit Heirloom Story Mode</strong><br>
      <sub><a href="src/components/cookbook/cookbook-home.tsx"><code>cookbook-home.tsx</code></a> renders the cover, Meet the Kitchen Crew, Cultural Glossary, and interactive “What Should We Bake?” picker.</sub>
    </td>
    <td width="33%" valign="top">
      <sub><samp>STAGE 03 · COUNTER UX</samp></sub><br>
      <strong>Kitchen Mode + Home Bridge</strong><br>
      <sub><a href="src/components/cookbook/recipe-view.tsx"><code>recipe-view.tsx</code></a> adds Screen Wake Lock, multi-timers, smart scaling, and an optional link to <a href="src/lib/home"><code>src/lib/home/</code></a>.</sub>
    </td>
  </tr>
</table>

---

<sub><samp>02 / INTERACTIVE COOKBOOK CRAFT</samp></sub>

Designed for two real-world moments — curled up on the couch reading family memories, and propped on an iPad at the counter with flour-dusted hands:

<table width="100%">
  <tr>
    <td width="50%" valign="top">
      <sub><samp>FEATURE 01 · MULTI-VOICE</samp></sub><br>
      <strong>Family Marginalia Notes</strong><br>
      <sub>Color-coded handwritten cards preserve <strong>Margot’s Notes</strong>, <strong>LaoLao’s Notes</strong>, and <strong>Bubbee’s Notes</strong> right beside the recipes — keeping every family voice intact.</sub>
    </td>
    <td width="50%" valign="top">
      <sub><samp>FEATURE 02 · HANDS-FREE</samp></sub><br>
      <strong>Kitchen Mode + Wake Lock</strong><br>
      <sub>One tap switches into Cast Iron Dark or Warm Flour Light step-focus cards with <code>navigator.wakeLock</code> and Web Speech API <strong>Read Step Aloud</strong>.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <sub><samp>FEATURE 03 · CO-OP PLAY</samp></sub><br>
      <strong>Kid Jobs &amp; Sensory Cues</strong><br>
      <sub>Highlights toddler/kid-friendly tasks (<em>Whisk &amp; Mix</em>, <em>Little Hands Shaping</em>), adult heat checks, and Bubbee’s <em>“bake by look”</em> visual cues.</sub>
    </td>
    <td width="50%" valign="top">
      <sub><samp>FEATURE 04 · TIME &amp; MATH</samp></sub><br>
      <strong>Multi-Timers &amp; Fraction Scaling</strong><br>
      <sub>Persistent multi-timer dock (including LaoLao’s locked 13-minute baozi steamer countdown with audio chime) plus <code>½× / 1× / 2×</code> smart fractions and <code>US / Grams</code> toggle.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <sub><samp>FEATURE 05 · TWO HERITAGES</samp></sub><br>
      <strong>Cultural Glossary &amp; Bilingual Type</strong><br>
      <sub>Celebrates Taiwanese and Jewish roots side by side — from <code>肉松</code> and <code>燙麵</code> to <code>challah</code>, <code>latkes</code>, and <code>hamantaschen</code> — with <code>Noto Serif TC</code> support.</sub>
    </td>
    <td width="50%" valign="top">
      <sub><samp>FEATURE 06 · KEEPSAKE</samp></sub><br>
      <strong>Family Kitchen Memory Log</strong><br>
      <sub>Saves funny kitchen quotes and baking memories per recipe on-device, plus a PWA manifest (<a href="src/app/manifest.ts"><code>manifest.ts</code></a>) for iPad Home Screen installation.</sub>
    </td>
  </tr>
</table>

---

<sub><samp>03 / SYSTEM ARCHITECTURE</samp></sub>

<table width="100%">
  <tr>
    <td width="50%" valign="top">
      <sub><samp>LAYER 01 · </samp><a href="src/app/globals.css"><code>globals.css</code></a> &amp; <a href="src/app/layout.tsx"><code>layout.tsx</code></a></sub><br>
      <strong>Print-Proof Style System</strong><br>
      <sub>Powder Blue &amp; Blush Pink gingham, Frosting Blush medallions, Robin’s-Egg Blue <em>Margot’s Notes</em>, and Periwinkle Lavender accents paired with <code>Rye</code>, <code>Quicksand</code>, <code>EB Garamond</code>, <code>Caveat</code>, and <code>Patrick Hand</code>.</sub>
    </td>
    <td width="50%" valign="top">
      <sub><samp>LAYER 02 · </samp><a href="src/content/cookbook.json"><code>src/content/cookbook.json</code></a></sub><br>
      <strong>Cookbook Dataset</strong><br>
      <sub>Canonical typed graph of 7 chapters, 32 recipes, structured ingredients, step metadata, and full front/back matter.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <sub><samp>LAYER 03 · </samp><a href="src/lib/cookbook"><code>src/lib/cookbook/</code></a></sub><br>
      <strong>Domain &amp; Scaling Engine</strong><br>
      <sub>Type definitions, fraction formatter (<code>½</code>, <code>⅓</code>, <code>¾</code>), unit conversion, Kitchen Crew directory, and Cultural Glossary.</sub>
    </td>
    <td width="50%" valign="top">
      <sub><samp>LAYER 04 · </samp><a href="src/components/cookbook"><code>src/components/cookbook/</code></a></sub><br>
      <strong>Book &amp; Kitchen UI</strong><br>
      <sub>Editorial cover, interactive recipe picker, hand-crafted SVG kitchen doodles, Story Mode spreads, and Kitchen Mode timer dock.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <sub><samp>LAYER 05 · </samp><a href="src/app/recipes/%5Bslug%5D/page.tsx"><code>src/app/recipes/[slug]/</code></a></sub><br>
      <strong>Static Recipe Routes</strong><br>
      <sub>All 32 recipe pages statically prerendered via <code>generateStaticParams</code> for instant kitchen counter loads.</sub>
    </td>
    <td width="50%" valign="top">
      <sub><samp>LAYER 06 · </samp><a href="src/lib/home"><code>src/lib/home/</code></a> &amp; <a href="src/app/home/page.tsx"><code>/home</code></a></sub><br>
      <strong>Smart Kitchen Bridge</strong><br>
      <sub>Optional Apple Home View dashboard with pluggable <code>mock</code>, <code>homebridge</code>, and <code>home-assistant</code> server adapters.</sub>
    </td>
  </tr>
</table>

<details>
<summary><sub><samp>VIEW STYLE TOKENS &amp; PHOTO DROP-IN GUIDE ↘</samp></sub></summary>
<br>

- **Print-Proof Palette:** Pure Porcelain (`#FFFFFF`) interior pages framed by **KitchenAid Blue** (`#D0E8EF`) & **Strawberry Milk** (`#F7DCE1`) CSS gingham, **Frosting Blush** (`#FADFDF`) scalloped medallions, **Robin’s-Egg Blue** (`#A6D7DF`) *Margot’s Note* bands, and **Periwinkle Frost** (`#B8B0CD`) / **Deep Lavender** (`#6C618E`) typography; Kitchen Mode defaults to **Cast Iron Slate** (`#1E1D22`).
- **Family Photography:** Includes Megan Jo’s cover & interior family portraits (`public/images/proofs/`). Additional recipe photos can be dropped into `public/images/cookbook/` named by recipe slug.

</details>

---

<sub><samp>04 / WORKFLOW</samp></sub>

```bash
npm install     # install Next.js 16, React 19, and Tailwind CSS v4 dependencies
npm run sync    # pull latest edits from the Batter Together Google Doc into cookbook.json
npm run dev     # start local cookbook at http://localhost:3000 (and /home)
npm run build   # verify TypeScript and statically prerender all 40 routes
```

> **Live Google Doc Sync:** Run `npm run sync:check` to preview changes without writing, or trigger the [`.github/workflows/sync-cookbook.yml`](.github/workflows/sync-cookbook.yml) GitHub Action (with a read-only `GOOGLE_SERVICE_ACCOUNT_JSON` secret) to automatically open a Pull Request whenever the manuscript is edited. Digital-only tweaks in [`src/content/overrides.json`](src/content/overrides.json) are preserved across every sync.

Copy `.env.example` to `.env.local` if connecting the `/home` companion view to a live **Homebridge** or **Home Assistant** bridge.

---

<p align="right">
  <sub><samp>EDITION 001 · </samp><em>Secret ingredient: L-O-V-E</em> · <a href="https://margotandjo.com">margotandjo.com</a> · <a href="https://github.com/joshmateo/margot-and-jo">Repository</a> · <a href="https://github.com/joshmateo">GitHub Profile</a></sub>
</p>
