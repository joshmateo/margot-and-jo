export type ChapterAccent = "honey" | "raspberry" | "sage" | "cobalt" | "espresso";

export type VoiceSpeaker = "margot" | "laolao" | "bubbee";

export type HeritageTag = "taiwanese" | "jewish" | "family";

export type KidLevel = "toddler-helper" | "little-chef" | "family-project";

export interface VoiceNote {
  speaker: VoiceSpeaker;
  label: string;
  text: string;
}

export interface RecipeMeta {
  prepTime?: string;
  cookTime?: string;
  totalTime?: string;
  yieldText?: string;
  ingredientNote?: string;
}

export interface FunMeta {
  messLevel: 1 | 2 | 3;
  kidLevel: KidLevel;
  heritage: HeritageTag[];
}

export interface Ingredient {
  group?: string;
  raw: string;
  amount?: number;
  unit?: string;
  grams?: number;
  item: string;
  scalable: boolean;
}

export interface RecipeStep {
  text: string;
  kidJob?: string;
  adultSafety?: boolean;
  sensoryCue?: string;
  timerMinutes?: number;
  timerLabel?: string;
  lockTimer?: boolean;
}

export interface Recipe {
  slug: string;
  title: string;
  chapterId: string;
  chapterNumber: number;
  chapterTitle: string;
  story: string[];
  voices: VoiceNote[];
  meta: RecipeMeta;
  funMeta: FunMeta;
  ingredients: Ingredient[];
  steps: RecipeStep[];
  photoCount: number;
  photoIds: string[];
  photos?: string[];
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  accent: ChapterAccent;
  doodle: string;
  recipeCount: number;
}

export interface CookbookData {
  title: string;
  subtitle: string;
  dedication: string;
  dedicationNote?: string;
  introduction: string[];
  acknowledgements: string[];
  chapters: Chapter[];
  recipes: Recipe[];
}

export interface CrewMember {
  id: string;
  name: string;
  role: string;
  signature: string;
  accent: ChapterAccent;
}

export interface CulturalGlossaryItem {
  term: string;
  native?: string;
  pronunciation: string;
  heritage: "Taiwanese" | "Jewish";
  meaning: string;
}
