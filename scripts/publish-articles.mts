// Loads content/articles.json into Supabase. Safe to re-run: articles are upserted by slug.
// With --publish, articles are saved as published. Without it, new articles are saved as
// drafts and existing ones keep their current status.
// Usage: npm run publish-articles [-- --publish] [-- <slug> ...]
// Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY (service role) in .env.local.

import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";

import type { ArticleFile } from "./articles.mts";

const args = process.argv.slice(2);
const publish = args.includes("--publish");
const onlySlugs = new Set(args.filter((a) => !a.startsWith("--")));

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
if (!url || !secret) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local");
  process.exit(1);
}
const db = createClient(url, secret, { auth: { persistSession: false } });

const all: ArticleFile[] = JSON.parse(await readFile("content/articles.json", "utf8"));
const articles = onlySlugs.size ? all.filter((a) => onlySlugs.has(a.slug)) : all;
if (articles.length === 0) {
  console.error("No matching articles; run `npm run articles` first.");
  process.exit(1);
}

const { data: topics, error: topicsError } = await db.from("topics").select("id, slug");
if (topicsError) throw new Error(`Loading topics failed: ${topicsError.message}`);
const topicId = new Map(topics.map((t) => [t.slug, t.id as string]));

for (const a of articles) {
  const { data: row, error } = await db
    .from("articles")
    .upsert(
      {
        slug: a.slug,
        title: a.title,
        hook: a.hook,
        body: a.body,
        reading_minutes: a.reading_minutes,
        image_url: a.image_url,
        image_author: a.image_author,
        image_license: a.image_license,
        image_source_url: a.image_source_url,
        source_title: a.source_title,
        source_url: a.source_url,
        source_revision_id: a.source_revision_id,
        source_page_id: a.source_page_id,
        model: a.model,
        // Left out without --publish: new rows get the column default (draft) and
        // existing rows keep their status.
        ...(publish && { status: "published" }),
      },
      { onConflict: "slug" },
    )
    .select("id, status")
    .single();
  if (error) throw new Error(`Saving ${a.slug} failed: ${error.message}`);

  const links = a.topics.map((slug) => {
    const id = topicId.get(slug);
    if (!id) throw new Error(`${a.slug}: unknown topic "${slug}"`);
    return { article_id: row.id, topic_id: id };
  });
  const { error: clearError } = await db.from("article_topics").delete().eq("article_id", row.id);
  if (clearError) throw new Error(`Clearing topics for ${a.slug} failed: ${clearError.message}`);
  const { error: linkError } = await db.from("article_topics").insert(links);
  if (linkError) throw new Error(`Saving topics for ${a.slug} failed: ${linkError.message}`);

  const { error: clearRelatedError } = await db
    .from("article_links")
    .delete()
    .eq("article_id", row.id);
  if (clearRelatedError) {
    throw new Error(`Clearing related for ${a.slug} failed: ${clearRelatedError.message}`);
  }
  if (a.related.length) {
    const { error: relatedError } = await db.from("article_links").insert(
      a.related.map((r, i) => ({
        article_id: row.id,
        target_page_id: r.page_id,
        target_title: r.title,
        rank: i + 1,
      })),
    );
    if (relatedError) throw new Error(`Saving related for ${a.slug} failed: ${relatedError.message}`);
  }

  console.log(`${row.status.padEnd(9)}  ${a.slug}`);
}
console.log(`\n${articles.length} article(s) saved. Rebuild the site to show changes.`);
