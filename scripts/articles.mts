// Validates condensed articles in content/articles/*.md and bundles them into
// content/articles.json (read by the app without Supabase, and by publish-articles).
// Usage: node scripts/articles.mts

import { existsSync } from "node:fs";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";

const ARTICLES_DIR = "content/articles";
const BUNDLE_FILE = "content/articles.json";
const SOURCES_DIR = ".sources";
const WORDS_PER_MINUTE = 230;
// 5-minute reads: rounds to 5 at 230 words per minute.
const MIN_WORDS = 1050;
const MAX_WORDS = 1250;
const TOPICS = new Set([
  "science", "nature", "space", "mathematics", "technology", "health",
  "history", "geography", "arts", "music-film", "society", "philosophy-religion",
]);

export type ArticleFile = {
  slug: string;
  title: string;
  hook: string;
  topics: string[];
  body: string;
  words: number;
  reading_minutes: number;
  source_title: string;
  source_url: string;
  source_revision_id: number;
  image_url: string | null;
  image_author: string | null;
  image_license: string | null;
  image_source_url: string | null;
  model: string;
};

function parseFrontmatter(text: string, file: string) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`${file}: missing frontmatter`);
  const fields: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) fields[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { fields, body: match[2].trim() };
}

function countWords(markdown: string): number {
  return markdown
    .replace(/^#+\s.*$/gm, "")
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

async function readArticle(file: string): Promise<ArticleFile> {
  const { fields, body } = parseFrontmatter(await readFile(file, "utf8"), file);
  const words = countWords(body);
  return {
    slug: basename(file, ".md"),
    title: fields.title,
    hook: fields.hook,
    topics: (fields.topics ?? "").split(",").map((t) => t.trim()).filter(Boolean),
    body,
    words,
    reading_minutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
    source_title: fields.source_title,
    source_url: fields.source_url,
    source_revision_id: Number(fields.source_revision_id),
    image_url: fields.image_url ?? null,
    image_author: fields.image_author ?? null,
    image_license: fields.image_license ?? null,
    image_source_url: fields.image_source_url ?? null,
    model: fields.model ?? "claude-opus-5-5",
  };
}

async function validate(a: ArticleFile): Promise<string[]> {
  const problems: string[] = [];
  for (const key of ["title", "hook", "source_title", "source_url"] as const) {
    if (!a[key]) problems.push(`missing ${key}`);
  }
  if (!Number.isInteger(a.source_revision_id) || a.source_revision_id <= 0) {
    problems.push("missing source_revision_id");
  }
  if (a.hook && a.hook.length > 120) problems.push(`hook is ${a.hook.length} chars (max 120)`);
  if (a.topics.length < 1 || a.topics.length > 3) problems.push(`${a.topics.length} topics (need 1–3)`);
  for (const t of a.topics) if (!TOPICS.has(t)) problems.push(`unknown topic "${t}"`);
  if (a.words < MIN_WORDS || a.words > MAX_WORDS) {
    problems.push(`${a.words} words (need ${MIN_WORDS}–${MAX_WORDS})`);
  }
  const headings = a.body.match(/^## /gm)?.length ?? 0;
  if (headings < 3 || headings > 6) problems.push(`${headings} section headings (need 3–6)`);
  if (/^# /m.test(a.body)) problems.push("body has an H1; the page renders the title");
  // Quotations longer than one sentence: a quoted span containing a sentence break.
  for (const q of a.body.match(/"[^"\n]*"|“[^”\n]*”/g) ?? []) {
    if (/[.!?]\s+[A-Z]/.test(q)) problems.push(`long quotation: ${q.slice(0, 60)}…`);
  }
  // Images must come with a full credit.
  const imageFields = [a.image_url, a.image_author, a.image_license, a.image_source_url];
  if (imageFields.some(Boolean) && !imageFields.every(Boolean)) problems.push("incomplete image credit");
  // If the fetched source is present, the article must match its revision.
  const sourceFile = join(SOURCES_DIR, `${a.slug}.json`);
  if (existsSync(sourceFile)) {
    const source = JSON.parse(await readFile(sourceFile, "utf8"));
    if (source.revision_id !== a.source_revision_id) {
      problems.push(`written from revision ${a.source_revision_id}, but ${sourceFile} has ${source.revision_id}`);
    }
  }
  return problems;
}

const files = (await readdir(ARTICLES_DIR)).filter((f) => f.endsWith(".md")).sort();
const articles = await Promise.all(files.map((f) => readArticle(join(ARTICLES_DIR, f))));

let failed = 0;
for (const a of articles) {
  const problems = await validate(a);
  if (problems.length) failed++;
  const status = problems.length ? `✗ ${problems.join("; ")}` : "✓";
  console.log(`${a.slug.padEnd(26)} ${String(a.words).padStart(5)} words  ${a.reading_minutes} min  ${status}`);
}
console.log(`\n${articles.length - failed}/${articles.length} articles pass`);

if (failed) process.exit(1);
await writeFile(BUNDLE_FILE, JSON.stringify(articles, null, 2) + "\n");
console.log(`Wrote ${BUNDLE_FILE}`);
