import "server-only";

import { createClient } from "@supabase/supabase-js";
import { cacheLife } from "next/cache";

import bundled from "../../content/articles.json";
import { pickRelated } from "./related";
import type { Article, ArticleCard } from "./types";

const CARD_COLUMNS = "slug, title, hook, image_url";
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
type LocalArticle = Article & { source_page_id: number; related: { page_id: number }[] };
const localArticles: LocalArticle[] = bundled;

const toCard = ({ slug, title, hook, image_url }: ArticleCard): ArticleCard => ({
  slug,
  title,
  hook,
  image_url,
});

export async function getArticleCards(): Promise<ArticleCard[]> {
  "use cache";
  cacheLife("max");

  const db = supabase();
  if (!db) {
    return localArticles.map(toCard);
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

/** The 0–3 published articles to suggest after this one, best first. */
export async function getRelatedCards(slug: string): Promise<ArticleCard[]> {
  "use cache";
  cacheLife("max");

  const db = supabase();
  if (!db) {
    const article = localArticles.find((a) => a.slug === slug);
    if (!article) return [];
    const own = article.related.flatMap(
      (r) => localArticles.find((a) => a.source_page_id === r.page_id) ?? [],
    );
    const rankOf = (a: LocalArticle) =>
      a.related.findIndex((r) => r.page_id === article.source_page_id);
    const incoming = localArticles
      .filter((a) => rankOf(a) !== -1)
      .sort((a, b) => rankOf(a) - rankOf(b) || a.title.localeCompare(b.title));
    return pickRelated(slug, own, incoming).map(toCard);
  }

  const fail = (message: string) => new Error(`Loading related for "${slug}" failed: ${message}`);

  const { data: article, error } = await db
    .from("articles")
    .select("source_page_id, article_links(target_page_id, rank)")
    .eq("status", "published")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw fail(error.message);
  if (!article?.source_page_id) return [];

  const rank = new Map<number, number>(
    article.article_links.map((l) => [l.target_page_id, l.rank]),
  );
  const [own, incoming] = await Promise.all([
    db
      .from("articles")
      .select(`${CARD_COLUMNS}, source_page_id`)
      .eq("status", "published")
      .in("source_page_id", [...rank.keys()]),
    db
      .from("articles")
      .select(`${CARD_COLUMNS}, article_links!inner(rank)`)
      .eq("status", "published")
      .eq("article_links.target_page_id", article.source_page_id),
  ]);
  if (own.error) throw fail(own.error.message);
  if (incoming.error) throw fail(incoming.error.message);

  return pickRelated(
    slug,
    own.data
      .sort((a, b) => rank.get(a.source_page_id)! - rank.get(b.source_page_id)!)
      .map(toCard),
    incoming.data
      .sort(
        (a, b) =>
          a.article_links[0].rank - b.article_links[0].rank || a.title.localeCompare(b.title),
      )
      .map(toCard),
  );
}
