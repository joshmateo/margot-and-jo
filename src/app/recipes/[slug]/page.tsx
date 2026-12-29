import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { RecipeView } from "@/components/cookbook/recipe-view";
import { SiteHeader } from "@/components/cookbook/site-header";
import {
  getAdjacentRecipes,
  getAllRecipes,
  getChapterById,
  getRecipeBySlug,
} from "@/lib/cookbook";

export function generateStaticParams() {
  return getAllRecipes().map((recipe) => ({ slug: recipe.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const recipe = getRecipeBySlug(slug);
  if (!recipe) {
    return { title: "Recipe Not Found — Batter Together" };
  }
  const title = `${recipe.title} — Batter Together`;
  const description =
    recipe.story[0] || `Chapter ${recipe.chapterNumber}: ${recipe.chapterTitle}`;
  const url = `/recipes/${recipe.slug}`;
  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      type: "article",
    },
  };
}

export default async function RecipePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const recipe = getRecipeBySlug(slug);
  if (!recipe) {
    notFound();
  }

  const chapter = getChapterById(recipe.chapterId);
  const { prev, next } = getAdjacentRecipes(slug);

  return (
    <>
      <SiteHeader compact />
      <RecipeView
        recipe={recipe}
        chapter={chapter}
        prevRecipe={prev}
        nextRecipe={next}
      />
    </>
  );
}
