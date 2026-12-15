import cookbookRaw from "@/content/cookbook.json";
import type {
  Chapter,
  CookbookData,
  CrewMember,
  CulturalGlossaryItem,
  Ingredient,
  Recipe,
} from "./types";

const cookbook = cookbookRaw as CookbookData;

export function getCookbook(): CookbookData {
  return cookbook;
}

export function getAllRecipes(): Recipe[] {
  return cookbook.recipes;
}

export function getRecipeBySlug(slug: string): Recipe | undefined {
  return cookbook.recipes.find((r) => r.slug === slug);
}

export function getChapterById(id: string): Chapter | undefined {
  return cookbook.chapters.find((c) => c.id === id);
}

export function getAdjacentRecipes(slug: string): {
  prev?: Recipe;
  next?: Recipe;
} {
  const index = cookbook.recipes.findIndex((r) => r.slug === slug);
  if (index === -1) return {};
  return {
    prev: index > 0 ? cookbook.recipes[index - 1] : undefined,
    next:
      index < cookbook.recipes.length - 1
        ? cookbook.recipes[index + 1]
        : undefined,
  };
}

export const KITCHEN_CREW: CrewMember[] = [
  {
    id: "margot",
    name: "Margot",
    role: "Head Whisker & Chief Critic (Age 5)",
    signature: "“Margot, mix!” — insists on cinnamon rights & licks the spatula.",
    accent: "raspberry",
  },
  {
    id: "mom",
    name: "Christine (Mom)",
    role: "Author & Ambitious Baker",
    signature: "Blends Taiwanese roots, pastry-chef ambition, and toddler patience.",
    accent: "honey",
  },
  {
    id: "laolao",
    name: "LaoLao (姥姥)",
    role: "Taiwanese Dumpling & Baozi Master",
    signature: "Cooks by weather, flour, and mood. Never wrote down a measurement.",
    accent: "sage",
  },
  {
    id: "bubbee",
    name: "Bubbee",
    role: "Cookie Legend & Holiday Host",
    signature: "Secret ingredient: L-O-V-E. Bakes by look, never by the timer.",
    accent: "cobalt",
  },
  {
    id: "josh",
    name: "Josh (Daddy)",
    role: "Scrambled Egg Chef & Dishwashing Hero",
    signature: "Pink rubber gloves ready; occasionally steals warm muffins.",
    accent: "espresso",
  },
  {
    id: "baby-jo",
    name: "Baby Jo",
    role: "Apprentice Observer",
    signature: "Watching wide-eyed from the counter—next in line to shout “Mix!”",
    accent: "honey",
  },
  {
    id: "frankie",
    name: "Frankie",
    role: "Floor Vacuum",
    signature: "Official crumb-cleanup specialist (per Margot’s Acknowledgements).",
    accent: "espresso",
  },
];

export const CULTURAL_GLOSSARY: CulturalGlossaryItem[] = [
  {
    term: "肉松",
    native: "Ròusōng",
    pronunciation: "roh-song",
    heritage: "Taiwanese",
    meaning:
      "Savory-sweet fluffy dried meat floss sprinkled over fried rice, congee, and buns—Mom’s childhood lunchbox staple.",
  },
  {
    term: "tāng miàn",
    native: "燙麵",
    pronunciation: "tahng myen",
    heritage: "Taiwanese",
    meaning:
      "Scalded dough made with hot water, keeping LaoLao’s scallion pancakes tender, soft, and easy to roll paper-thin.",
  },
  {
    term: "baozi",
    native: "包子",
    pronunciation: "bow-dzuh",
    heritage: "Taiwanese",
    meaning:
      "Fluffy steamed filled buns—turned into pink-eared piggy sweet bean buns for Margot’s date-night sessions with LaoLao.",
  },
  {
    term: "challah",
    native: "חלה",
    pronunciation: "khah-lah",
    heritage: "Jewish",
    meaning:
      "Soft, pillowy braided egg bread for Shabbat and holidays—broken into a stress-free three-day project for little hands.",
  },
  {
    term: "latkes",
    native: "לאַטקעס",
    pronunciation: "laht-kuhs",
    heritage: "Jewish",
    meaning:
      "Crispy fried potato pancakes served piping hot with applesauce and sour cream—Bubbee skips peeling the potatoes.",
  },
  {
    term: "hamantaschen",
    native: "המן־טאַשן",
    pronunciation: "hah-mahn-tah-shuhn",
    heritage: "Jewish",
    meaning:
      "Triangular filled Purim cookies folded around jam or chocolate—Bubbee used to bake thousands to donate.",
  },
];

const FRACTION_MAP: Array<[number, string]> = [
  [0.125, "⅛"],
  [0.25, "¼"],
  [1 / 3, "⅓"],
  [0.375, "⅜"],
  [0.5, "½"],
  [0.625, "⅝"],
  [2 / 3, "⅔"],
  [0.75, "¾"],
  [0.875, "⅞"],
];

export function formatFraction(value: number): string {
  const whole = Math.floor(value + 0.0001);
  const remainder = value - whole;

  if (remainder < 0.06) {
    return whole === 0 ? "0" : String(whole);
  }
  if (remainder > 0.94) {
    return String(whole + 1);
  }

  let closest = FRACTION_MAP[0];
  let minDiff = Math.abs(remainder - closest[0]);
  for (const entry of FRACTION_MAP) {
    const diff = Math.abs(remainder - entry[0]);
    if (diff < minDiff) {
      minDiff = diff;
      closest = entry;
    }
  }

  if (minDiff < 0.07) {
    return whole > 0 ? `${whole} ${closest[1]}` : closest[1];
  }

  return Number(value.toFixed(1)).toString();
}

export function formatScaledIngredient(
  ingredient: Ingredient,
  scale: number,
  preferMetric: boolean,
): string {
  if (!ingredient.scalable || typeof ingredient.amount !== "number") {
    return ingredient.raw;
  }

  if (preferMetric && typeof ingredient.grams === "number") {
    const scaledGrams = Math.round(ingredient.grams * scale);
    return `${scaledGrams}g ${ingredient.item}`;
  }

  if (scale === 1 && !preferMetric) {
    return ingredient.raw;
  }

  const scaled = ingredient.amount * scale;
  const qty = formatFraction(scaled);
  const unit = ingredient.unit ? `${ingredient.unit} ` : "";
  const gramsHint =
    typeof ingredient.grams === "number"
      ? ` (${Math.round(ingredient.grams * scale)}g)`
      : "";
  return `${qty} ${unit}${ingredient.item}${gramsHint}`;
}

export function kidLevelLabel(level: Recipe["funMeta"]["kidLevel"]): string {
  switch (level) {
    case "toddler-helper":
      return "Toddler Helper";
    case "little-chef":
      return "Little Chef";
    case "family-project":
      return "Family Project";
  }
}
