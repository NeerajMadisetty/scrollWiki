import "server-only";

import { createClient } from "@supabase/supabase-js";
import { cacheLife } from "next/cache";

import bundled from "../../content/articles.json";
import type { Article, ArticleCard } from "./types";

const CARD_COLUMNS = "slug, title, hook, reading_minutes, image_url";
const ARTICLE_COLUMNS =
  "slug, title, hook, body, reading_minutes, image_url, image_author, image_license, image_source_url, source_title, source_url, source_revision_id";

// Articles change only when the generation script runs and the site is rebuilt,
// so every read is cached for the life of the build.

function supabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

// Without Supabase configured, the app reads the bundled articles in content/
// (built by `npm run articles`), so it works before the database exists.
const localArticles: Article[] = bundled;

export async function getArticleCards(): Promise<ArticleCard[]> {
  "use cache";
  cacheLife("max");

  const db = supabase();
  if (!db) {
    return localArticles.map(
      ({ slug, title, hook, reading_minutes, image_url }) => ({
        slug,
        title,
        hook,
        reading_minutes,
        image_url,
      }),
    );
  }

  const { data, error } = await db
    .from("articles")
    .select(CARD_COLUMNS)
    .eq("status", "published")
    .order("title");
  if (error) throw new Error(`Loading articles failed: ${error.message}`);
  return data;
}

export async function getArticle(slug: string): Promise<Article | null> {
  "use cache";
  cacheLife("max");

  const db = supabase();
  if (!db) return localArticles.find((a) => a.slug === slug) ?? null;

  const { data, error } = await db
    .from("articles")
    .select(ARTICLE_COLUMNS)
    .eq("status", "published")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(`Loading article "${slug}" failed: ${error.message}`);
  return data;
}
