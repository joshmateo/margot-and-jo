#!/usr/bin/env node
/**
 * Syncs edits from the "Batter Together" Google Doc into src/content/cookbook.json.
 *
 * Supported sources (auto-detected in order):
 *   1. --input <path/to/doc-body.json>  (local JSON dump)
 *   2. GOOGLE_SERVICE_ACCOUNT_JSON      (direct Google Docs API via JWT — ideal for GitHub Actions)
 *   3. GOOGLE_ACCESS_TOKEN              (direct Google Docs API via bearer token)
 *   4. `gdocs` CLI                      (local Antigravity / Google Docs CLI)
 *
 * Flags:
 *   --doc <DOC_ID>   Override COOKBOOK_GOOGLE_DOC_ID
 *   --dry-run        Print diff summary without writing src/content/cookbook.json
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_FILE = path.join(ROOT, "src/content/cookbook.json");
const OVERRIDES_FILE = path.join(ROOT, "src/content/overrides.json");
const DEFAULT_DOC_ID = "1x2OII3J_J5KnPe7EtlJWFI-iZiAJ0DU0aCpEKi4NuFk";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run") || args.includes("--check");
const docFlagIdx = args.indexOf("--doc");
const inputFlagIdx = args.indexOf("--input");
const docId =
  (docFlagIdx !== -1 ? args[docFlagIdx + 1] : null) ||
  process.env.COOKBOOK_GOOGLE_DOC_ID ||
  DEFAULT_DOC_ID;
const inputPath = inputFlagIdx !== -1 ? args[inputFlagIdx + 1] : null;

const CHAPTER_DEFINITIONS = [
  {
    match: "Chapter 1: Bright Mornings & Little Bites",
    id: "bright-mornings",
    number: 1,
    title: "Bright Mornings & Little Bites",
    subtitle:
      "Toddler-tower breakfasts, bakery-style muffins, and Daddy's silky scrambled eggs.",
    accent: "honey",
    doodle: "whisk",
  },
  {
    match: "Showstopper Cakes & Celebration Bakes",
    id: "showstopper-cakes",
    number: 2,
    title: "Showstopper Cakes & Celebration Bakes",
    subtitle:
      "Birthday traditions, towering crêpe cakes, and ambitiously joyful baking projects.",
    accent: "raspberry",
    doodle: "cake",
  },
  {
    match: "Chapter 3: Cookies, Candies & Sweet Sandwiches",
    id: "cookies-candies",
    number: 3,
    title: "Cookies, Candies & Sweet Sandwiches",
    subtitle:
      "Cocoa-dusted hands, homemade marshmallows, and tea-party treats.",
    accent: "raspberry",
    doodle: "cookie",
  },
  {
    match: "Chapter 4: Lao Lao’s Kitchen",
    id: "laolaos-kitchen",
    number: 4,
    title: "LaoLao’s Kitchen",
    subtitle:
      "Taiwanese family roots, tāng miàn dough, piggy baozi, and 100-dumpling celebrations.",
    accent: "sage",
    doodle: "dumpling",
  },
  {
    match: "Chapter 5: The Main Event & Savory Classics",
    id: "savory-classics",
    number: 5,
    title: "The Main Event & Savory Classics",
    subtitle:
      "Weeknight favorites, handmade egg pasta, and holiday showstoppers.",
    accent: "espresso",
    doodle: "pasta",
  },
  {
    match: "Chapter 6: Cooking with Bubbee",
    id: "cooking-with-bubbee",
    number: 6,
    title: "Cooking with Bubbee",
    subtitle:
      "Secret ingredient L-O-V-E, three-day challah, crispy latkes, and 400 wedding cookies.",
    accent: "cobalt",
    doodle: "challah",
  },
  {
    match: "Chapter 7: Pies, Pavlovas, and Frozen Treats",
    id: "pies-pavlovas",
    number: 7,
    title: "Pies, Pavlovas, and Frozen Treats",
    subtitle:
      "Billowy meringues, salty pretzel crusts, and licking the ice cream spoon.",
    accent: "honey",
    doodle: "pie",
  },
];

const UNICODE_FRACTIONS = {
  "¼": 0.25,
  "½": 0.5,
  "¾": 0.75,
  "⅓": 1 / 3,
  "⅔": 2 / 3,
  "⅛": 0.125,
  "⅜": 0.375,
  "⅝": 0.625,
  "⅞": 0.875,
};

const KNOWN_UNITS = [
  "cups", "cup", "tablespoons", "tablespoon", "tbsp", "teaspoons", "teaspoon", "tsp",
  "ounces", "ounce", "oz", "pounds", "pound", "lbs", "lb", "grams", "gram", "g",
  "ml", "liters", "liter", "sticks", "stick", "cans", "can", "packages", "package",
  "packets", "packet", "bags", "bag", "cloves", "clove", "stalks", "stalk", "pinches", "pinch",
  "sheets", "sheet", "slices", "slice", "jars", "jar", "bunches", "bunch", "heads", "head",
];

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function base64Url(input) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

async function getServiceAccountAccessToken(saJson) {
  const sa = JSON.parse(saJson);
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = base64Url(
    JSON.stringify({
      iss: sa.client_email,
      scope: "https://www.googleapis.com/auth/documents.readonly",
      aud: "https://oauth2.googleapis.com/token",
      exp: now + 3600,
      iat: now,
    }),
  );
  const unsigned = `${header}.${claim}`;
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(unsigned);
  const signature = signer
    .sign(sa.private_key, "base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${unsigned}.${signature}`,
    }),
  });
  if (!res.ok) {
    throw new Error(`Service account OAuth failed (${res.status}): ${await res.text()}`);
  }
  const data = await res.json();
  return data.access_token;
}

async function fetchDocumentBody() {
  if (inputPath) {
    console.log(`Reading local Google Doc JSON: ${inputPath}`);
    const raw = JSON.parse(fs.readFileSync(inputPath, "utf8"));
    return raw.content || raw.body?.content || [];
  }

  if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON || process.env.GOOGLE_ACCESS_TOKEN) {
    console.log(`Fetching Google Doc ${docId} via Google Docs REST API...`);
    const token =
      process.env.GOOGLE_ACCESS_TOKEN ||
      (await getServiceAccountAccessToken(process.env.GOOGLE_SERVICE_ACCOUNT_JSON));
    const res = await fetch(`https://docs.googleapis.com/v1/documents/${docId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      throw new Error(`Google Docs API failed (${res.status}): ${await res.text()}`);
    }
    const doc = await res.json();
    return doc.body?.content || [];
  }

  if (process.env.CI) {
    throw new Error(
      "Missing GOOGLE_SERVICE_ACCOUNT_JSON or GOOGLE_ACCESS_TOKEN in CI environment. Configure the repository secret or run 'npm run sync' locally with gdocs CLI.",
    );
  }

  console.log(`Fetching Google Doc ${docId} via gdocs CLI...`);
  try {
    const out = execFileSync("gdocs", ["readonly", "dump-body", docId], {
      encoding: "utf8",
      maxBuffer: 25 * 1024 * 1024,
    });
    const parsed = JSON.parse(out);
    return parsed.content || parsed.body?.content || [];
  } catch (err) {
    if (err && err.code === "ENOENT") {
      throw new Error(
        "gdocs CLI was not found on PATH. Set GOOGLE_SERVICE_ACCOUNT_JSON / GOOGLE_ACCESS_TOKEN, or pass --input <path/to/doc.json>.",
      );
    }
    throw err;
  }
}

function parseLeadingAmount(raw) {
  const s = raw.trim();
  const rangeMatch = s.match(/^(\d+(?:\.\d+)?)\s*(?:to|-|–)\s*(\d+(?:\.\d+)?)\s+(.*)$/i);
  if (rangeMatch) {
    return {
      amount: (parseFloat(rangeMatch[1]) + parseFloat(rangeMatch[2])) / 2,
      rest: rangeMatch[3],
      isRange: true,
    };
  }
  const mixedUnicode = s.match(/^(\d+)\s*([¼½¾⅓⅔⅛⅜⅝⅞])\s+(.*)$/);
  if (mixedUnicode) {
    return {
      amount: parseInt(mixedUnicode[1], 10) + UNICODE_FRACTIONS[mixedUnicode[2]],
      rest: mixedUnicode[3],
    };
  }
  const singleUnicode = s.match(/^([¼½¾⅓⅔⅛⅜⅝⅞])\s+(.*)$/);
  if (singleUnicode) {
    return { amount: UNICODE_FRACTIONS[singleUnicode[1]], rest: singleUnicode[2] };
  }
  const mixedAscii = s.match(/^(\d+)\s+(\d+)\/(\d+)\s+(.*)$/);
  if (mixedAscii) {
    return {
      amount:
        parseInt(mixedAscii[1], 10) +
        parseInt(mixedAscii[2], 10) / parseInt(mixedAscii[3], 10),
      rest: mixedAscii[4],
    };
  }
  const asciiFrac = s.match(/^(\d+)\/(\d+)\s+(.*)$/);
  if (asciiFrac) {
    return {
      amount: parseInt(asciiFrac[1], 10) / parseInt(asciiFrac[2], 10),
      rest: asciiFrac[3],
    };
  }
  const plainNum = s.match(/^(\d+(?:\.\d+)?)\s+(.*)$/);
  if (plainNum) {
    return { amount: parseFloat(plainNum[1]), rest: plainNum[2] };
  }
  return null;
}

function parseIngredient(line, group) {
  const raw = line.trim();
  const gramsMatch = raw.match(/\((\d+(?:\.\d+)?)\s*g\b/i);
  const grams = gramsMatch ? parseFloat(gramsMatch[1]) : undefined;

  const parsed = parseLeadingAmount(raw);
  if (!parsed) {
    return { group, raw, item: raw, grams, scalable: false };
  }

  let rest = parsed.rest.trim();
  let unit = undefined;
  const firstWordMatch = rest.match(/^([a-zA-Z]+)\.?\s+(.*)$/);
  if (firstWordMatch && KNOWN_UNITS.includes(firstWordMatch[1].toLowerCase())) {
    unit = firstWordMatch[1];
    rest = firstWordMatch[2].trim();
  }
  rest = rest.replace(/^\([^)]*(?:g|ml|oz|tbsp|sticks)[^)]*\)\s*/i, "");

  return {
    group,
    raw,
    amount: parsed.amount,
    unit,
    grams,
    item: rest || raw,
    scalable: !parsed.isRange && typeof parsed.amount === "number",
  };
}

function enrichStep(text) {
  const lower = text.toLowerCase();
  const step = { text };

  if (/whisk|stir|beat|mix|fold|combine/.test(lower) && !/hot oil|boil|fry/.test(lower)) {
    step.kidJob = "Whisk & Mix";
  } else if (/crack.*egg|eggs/.test(lower)) {
    step.kidJob = "Crack the Eggs";
  } else if (/sprinkle|dust|garnish|top with|drizzle/.test(lower)) {
    step.kidJob = "Sprinkle & Decorate";
  } else if (/shape|roll|press|pinch|pleat|braid|ears|snout|raisin/.test(lower)) {
    step.kidJob = "Little Hands Shaping";
  } else if (/scrape.*bowl|lick/.test(lower)) {
    step.kidJob = "Spatula Duty";
  } else if (/spoon.*batter|scoop|divide/.test(lower)) {
    step.kidJob = "Scoop & Fill";
  }

  if (/preheat|oven|broil|hot oil|shimmering|fry|roaring boil|boiling water|sharp knife|hot coffee|steamer/.test(lower)) {
    step.adultSafety = true;
  }

  const sensoryPatterns = [
    /(golden brown[^.,;]*)/i,
    /(toothpick[^.,;]*clean)/i,
    /(doubled in size)/i,
    /(soft-to-medium peaks|stiff peaks|soft peaks)/i,
    /(edges are[^.,;]*centers[^.,;]*)/i,
    /(gentle wiggle)/i,
    /(spring back slowly)/i,
    /(smooth and elastic)/i,
    /(crispy[^.,;]*)/i,
  ];
  for (const pat of sensoryPatterns) {
    const m = text.match(pat);
    if (m) {
      step.sensoryCue = m[1].trim();
      break;
    }
  }

  const lockSteam = /do not open the lid for another (\d+)\s*minutes?/i.exec(text);
  if (lockSteam) {
    step.timerMinutes = parseInt(lockSteam[1], 10);
    step.timerLabel = "Steam Rest (Do Not Peek!)";
    step.lockTimer = true;
  } else {
    const rangeMin = /(\d+)\s*(?:to|-|–)\s*(\d+)\s*minutes?/i.exec(text);
    const singleMin = /(\d+)\s*minutes?/i.exec(text);
    const hours = /(\d+)\s*hours?/i.exec(text);
    if (rangeMin) {
      step.timerMinutes = parseInt(rangeMin[1], 10);
      step.timerLabel = `${rangeMin[1]}–${rangeMin[2]} min`;
    } else if (singleMin) {
      const m = parseInt(singleMin[1], 10);
      if (m >= 2 && m <= 180) {
        step.timerMinutes = m;
        step.timerLabel = `${m} min`;
      }
    } else if (hours) {
      const h = parseInt(hours[1], 10);
      if (h >= 1 && h <= 8) {
        step.timerMinutes = h * 60;
        step.timerLabel = `${h} hr${h > 1 ? "s" : ""}`;
      }
    }
  }

  return step;
}

function looksLikeIngredientLine(line) {
  const t = line.trim();
  if (!t || t.length > 260) return false;
  if (/^(preheat|in a |place |set |crack |whisk |transfer |heat |bring |combine |add |pour |stir |bake |roll |divide |line |using |to cook|to make|to assemble|when |start by|grate |scoop |just before|remove |cool |serve |let |beat |punch |cover |spread |arrange |drop |fry |steam |melt |sift |mix |fold |cook |simmer |boil |roast |slice |chop |pat |brush |glaze |chill |refrigerate |freeze |prepare |make the|for assembly|the golden rule)/i.test(t)) {
    return false;
  }
  if (/^(\d|[¼½¾⅓⅔⅛⅜⅝⅞]|a pinch|pinch of|a splash|splash of|a generous|neutral oil|flaky sea salt|freshly |finely |coarsely |thinly |lightly |salt,|kosher salt|fine salt|sea salt|black pepper|canola oil|olive oil|vegetable oil|coconut oil|applesauce|flour,|all-purpose|pink food|small raisins|powdered sugar|confectioners|nonstick|cooking spray|parchment|water,|ice |optional|extra |additional |zest of|juice of|handful|sprigs?|leaves|butter,|unsalted butter|heavy cream|sour cream|whole milk|granulated|brown sugar|vanilla|eggs?\b|egg yolks?|egg whites?|store-bought|dipping sauce)/i.test(t)) {
    return true;
  }
  return t.length < 110 && !/[.!?]$/.test(t);
}

function parseCookbook(contentElements) {
  const blocks = [];
  for (const el of contentElements) {
    if (!el.paragraph) continue;
    const style = el.paragraph.paragraphStyle?.namedStyleType || "NORMAL_TEXT";
    const text = (el.paragraph.elements || [])
      .map((e) => e.textRun?.content || "")
      .join("")
      .replace(/\u000b/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const imgs = (el.paragraph.elements || [])
      .filter((e) => e.inlineObjectElement)
      .map((e) => e.inlineObjectElement.inlineObjectId);
    if (text || imgs.length) blocks.push({ style, text, imgs });
  }

  const sections = [];
  let current = { title: "FRONT_MATTER", items: [] };
  for (const b of blocks) {
    if (b.style === "HEADING_1" && b.text) {
      sections.push(current);
      current = { title: b.text, items: [] };
    } else {
      current.items.push(b);
    }
  }
  sections.push(current);

  const introduction = (sections.find((s) => s.title === "Introduction")?.items || [])
    .map((i) => i.text)
    .filter(Boolean);
  const acknowledgements = (sections.find((s) => s.title === "Acknowledgements")?.items || [])
    .map((i) => i.text)
    .filter(Boolean);

  let activeChapter = null;
  const recipes = [];

  for (const sec of sections) {
    if (["FRONT_MATTER", "Introduction", "Acknowledgements"].includes(sec.title)) continue;

    const chapterMatch = CHAPTER_DEFINITIONS.find((c) => c.match === sec.title);
    if (chapterMatch) {
      activeChapter = chapterMatch;
      continue;
    }
    if (!activeChapter) continue;

    const cleanTitle = sec.title.replace("Chimichuri", "Chimichurri").trim();
    const slug = slugify(cleanTitle);
    const photoIds = sec.items.flatMap((i) => i.imgs);
    const lines = sec.items.map((i) => i.text).filter(Boolean);

    const story = [];
    const voices = [];
    const meta = {};
    const ingredients = [];
    const steps = [];

    let mode = "story";
    let currentGroup = undefined;
    let pendingVoice = null;
    let pendingMetaKey = null;

    for (const line of lines) {
      if (pendingVoice) {
        voices.push({
          ...pendingVoice,
          text: line.replace(/^["“]|["”]$/g, "").trim(),
        });
        pendingVoice = null;
        continue;
      }

      if (pendingMetaKey) {
        meta[pendingMetaKey] = line;
        pendingMetaKey = null;
        continue;
      }

      const voiceMatch = line.match(/^(Margot|Lao\s*Lao|Bubbee|Bubbie)(?:’s|'s)\s+Notes?\s*:\s*(.*)$/i);
      if (voiceMatch) {
        const raw = voiceMatch[1].toLowerCase().replace(/\s+/g, "");
        const speaker = raw === "margot" ? "margot" : raw === "laolao" ? "laolao" : "bubbee";
        const label =
          speaker === "margot"
            ? "Margot’s Note"
            : speaker === "laolao"
              ? "LaoLao’s Note"
              : "Bubbee’s Note";
        const noteText = voiceMatch[2].replace(/^["“]|["”]$/g, "").trim();
        if (noteText) voices.push({ speaker, label, text: noteText });
        else pendingVoice = { speaker, label };
        continue;
      }

      if (/^details:?$/i.test(line)) {
        if (mode === "story") mode = "meta";
        continue;
      }

      if (/^(prep\s*time|cook\s*time|bake\s*time|total\s*time|yields?)\s*:?$/i.test(line)) {
        const lower = line.toLowerCase();
        pendingMetaKey = lower.startsWith("prep")
          ? "prepTime"
          : lower.startsWith("cook") || lower.startsWith("bake")
            ? "cookTime"
            : lower.startsWith("total")
              ? "totalTime"
              : "yieldText";
        if (mode === "story") mode = "meta";
        continue;
      }

      if (/^(prep\s*time|cook\s*times?|bake\s*time|steam\s*time|total\s*time|chill\s*time|rise\s*time|yields?|servings?)\s*:/i.test(line)) {
        const idx = line.indexOf(":");
        const key = line.slice(0, idx).trim().toLowerCase();
        const val = line.slice(idx + 1).trim();
        if (key.startsWith("prep")) meta.prepTime = val;
        else if (key.startsWith("cook") || key.startsWith("bake") || key.startsWith("steam")) meta.cookTime = val;
        else if (key.startsWith("total")) meta.totalTime = val;
        else if (key.startsWith("yield") || key.startsWith("serving")) meta.yieldText = val;
        if (mode === "story") mode = "meta";
        continue;
      }

      if (/^(ingredients:?|ingredients\s*\([^)]*\))$/i.test(line)) {
        mode = "ingredients";
        if (line.includes("(")) {
          meta.ingredientNote = line.slice(line.indexOf("(") + 1, line.lastIndexOf(")"));
        }
        continue;
      }

      if (/^(instructions|directions|method|preparation|steps):?$/i.test(line)) {
        mode = "steps";
        continue;
      }

      if (
        (mode === "meta" || mode === "ingredients") &&
        line.length < 60 &&
        (/^for the /i.test(line) ||
          /^(filling|frosting|glaze|topping|crust|dough|sauce|ganache|buttercream|meringue|assembly):?$/i.test(line))
      ) {
        mode = "ingredients";
        currentGroup = line.replace(/:$/, "").trim();
        continue;
      }

      if (mode === "story") {
        if (looksLikeIngredientLine(line) && story.length > 0) {
          mode = "ingredients";
          ingredients.push(parseIngredient(line, currentGroup));
        } else {
          story.push(line);
        }
      } else if (mode === "meta" || mode === "ingredients") {
        if (looksLikeIngredientLine(line)) {
          mode = "ingredients";
          ingredients.push(parseIngredient(line, currentGroup));
        } else {
          mode = "steps";
          steps.push(enrichStep(line));
        }
      } else {
        steps.push(enrichStep(line));
      }
    }

    const heritage = [];
    if (activeChapter.id === "laolaos-kitchen" || /miso|japanese/i.test(cleanTitle)) heritage.push("taiwanese");
    if (activeChapter.id === "cooking-with-bubbee" || /passover|afikomen/i.test(story.join(" "))) heritage.push("jewish");
    if (heritage.length === 0) heritage.push("family");

    const messLevel = /cake|marshmallow|chocolate|dumpling|pasta|pie|pavlova|challah|latke|bun/i.test(cleanTitle)
      ? 3
      : /muffin|cookie|pancake|torte|roll|wellington|sammys|patties/i.test(cleanTitle)
        ? 2
        : 1;

    const kidLevel = /scrambled|granola|muffin|fries|sammys|ice cream|smash cake/i.test(cleanTitle)
      ? "toddler-helper"
      : /cookie|pancake|pasta|roll|miso|lamb|latke|hamantaschen|bun/i.test(cleanTitle)
        ? "little-chef"
        : "family-project";

    recipes.push({
      slug,
      title: cleanTitle,
      chapterId: activeChapter.id,
      chapterNumber: activeChapter.number,
      chapterTitle: activeChapter.title,
      story,
      voices,
      meta,
      funMeta: { messLevel, kidLevel, heritage },
      ingredients,
      steps,
      photoCount: photoIds.length,
      photoIds,
    });
  }

  return {
    title: "Batter Together",
    subtitle: "From First Whisks to Five Years Old: Growing Up in the Kitchen",
    dedication:
      "Margot’s Bubbee always says that the secret ingredient in everything she cooks is L-O-V-E.",
    introduction,
    acknowledgements,
    chapters: CHAPTER_DEFINITIONS.map((c) => ({
      id: c.id,
      number: c.number,
      title: c.title,
      subtitle: c.subtitle,
      accent: c.accent,
      doodle: c.doodle,
      recipeCount: recipes.filter((r) => r.chapterId === c.id).length,
    })),
    recipes,
  };
}

function applyOverrides(cookbook) {
  if (!fs.existsSync(OVERRIDES_FILE)) return cookbook;
  const overrides = JSON.parse(fs.readFileSync(OVERRIDES_FILE, "utf8"));
  const recipeOverrides = overrides.recipes || {};
  return {
    ...cookbook,
    ...(overrides.dedicationNote ? { dedicationNote: overrides.dedicationNote } : {}),
    recipes: cookbook.recipes.map((recipe) => {
      const patch = recipeOverrides[recipe.slug];
      if (!patch) return recipe;
      return {
        ...recipe,
        ...patch,
        meta: { ...recipe.meta, ...(patch.meta || {}) },
        funMeta: { ...recipe.funMeta, ...(patch.funMeta || {}) },
      };
    }),
  };
}

function summarizeDiff(prev, next) {
  if (!prev) {
    return { added: next.recipes.map((r) => r.title), removed: [], modified: [] };
  }
  const prevMap = new Map(prev.recipes.map((r) => [r.slug, r]));
  const nextMap = new Map(next.recipes.map((r) => [r.slug, r]));

  const added = [];
  const removed = [];
  const modified = [];

  for (const [slug, r] of nextMap) {
    if (!prevMap.has(slug)) added.push(r.title);
    else if (JSON.stringify(prevMap.get(slug)) !== JSON.stringify(r)) modified.push(r.title);
  }
  for (const [slug, r] of prevMap) {
    if (!nextMap.has(slug)) removed.push(r.title);
  }
  return { added, removed, modified };
}

async function main() {
  const content = await fetchDocumentBody();
  const parsed = applyOverrides(parseCookbook(content));

  const prev = fs.existsSync(OUT_FILE)
    ? JSON.parse(fs.readFileSync(OUT_FILE, "utf8"))
    : null;
  const diff = summarizeDiff(prev, parsed);
  const unchanged =
    prev && JSON.stringify(prev) === JSON.stringify(parsed);

  console.log(`\nParsed ${parsed.chapters.length} chapters and ${parsed.recipes.length} recipes.`);
  if (unchanged) {
    console.log("✓ src/content/cookbook.json is already up to date with the Google Doc.");
    return;
  }

  if (diff.added.length) console.log(`  + Added (${diff.added.length}): ${diff.added.join(", ")}`);
  if (diff.modified.length) console.log(`  ~ Updated (${diff.modified.length}): ${diff.modified.join(", ")}`);
  if (diff.removed.length) console.log(`  - Removed (${diff.removed.length}): ${diff.removed.join(", ")}`);

  if (dryRun) {
    console.log("\nDry run complete — no files written.");
    return;
  }

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, `${JSON.stringify(parsed, null, 2)}\n`);
  console.log(`\n✓ Updated ${path.relative(ROOT, OUT_FILE)}`);
}

main().catch((err) => {
  console.error("Sync failed:", err.message);
  process.exit(1);
});
