// Fetches a Wikipedia article's plain text, revision ID and lead image (Commons only).
// Usage: node scripts/fetch-source.mts "<title>" [out-dir]
// Writes <out-dir>/<slug>.json (default: .sources/), the input for condensing.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const API = "https://en.wikipedia.org/w/api.php";
const USER_AGENT =
  "scrollWiki/0.1 (https://github.com/NeerajMadisetty/scrollWiki; neerajkumar.m068@gmail.com)";
const IMAGE_WIDTH = 1600;

export type SourceImage = {
  url: string;
  author: string;
  license: string;
  source_url: string;
};

export type Source = {
  title: string;
  slug: string;
  url: string;
  revision_id: number;
  text: string;
  image: SourceImage | null;
  fetched_at: string;
};

type ApiPage = {
  title: string;
  missing?: boolean;
  extract?: string;
  pageimage?: string;
  revisions?: { revid: number }[];
  imagerepository?: string;
  imageinfo?: {
    thumburl?: string;
    url: string;
    descriptionurl: string;
    extmetadata?: Record<string, { value: string }>;
  }[];
};

async function query(params: Record<string, string>): Promise<ApiPage[]> {
  const url = new URL(API);
  const all = { action: "query", format: "json", formatversion: "2", ...params };
  for (const [k, v] of Object.entries(all)) url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`Wikipedia API ${res.status} for ${url}`);
  const body = (await res.json()) as { query?: { pages: ApiPage[] } };
  return body.query?.pages ?? [];
}

export function slugify(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\([^)]*\)/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripQuery(url: string): string {
  const u = new URL(url);
  u.search = "";
  return u.toString();
}

async function fetchImage(file: string): Promise<SourceImage | null> {
  const [page] = await query({
    titles: `File:${file}`,
    prop: "imageinfo",
    iiprop: "url|extmetadata",
    iiurlwidth: String(IMAGE_WIDTH),
  });
  const info = page?.imageinfo?.[0];
  // "shared" means the file lives on Wikimedia Commons; local files may be fair use.
  if (!info || page.imagerepository !== "shared") return null;

  const meta = info.extmetadata ?? {};
  const author = stripHtml(meta.Artist?.value ?? "");
  const license = stripHtml(meta.LicenseShortName?.value ?? "");
  if (!author || !license) return null;

  return {
    url: stripQuery(info.thumburl ?? info.url),
    author,
    license,
    source_url: info.descriptionurl.replace(/^https?:\/\/en\.wikipedia\.org\//, "https://commons.wikimedia.org/"),
  };
}

export async function fetchSource(title: string): Promise<Source> {
  const [page] = await query({
    titles: title,
    redirects: "1",
    prop: "extracts|revisions|pageimages",
    explaintext: "1",
    exsectionformat: "wiki",
    rvprop: "ids",
    piprop: "name",
  });
  if (!page || page.missing || !page.extract || !page.revisions?.[0]) {
    throw new Error(`Wikipedia article not found: ${title}`);
  }

  return {
    title: page.title,
    slug: slugify(page.title),
    url: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title.replaceAll(" ", "_"))}`,
    revision_id: page.revisions[0].revid,
    text: page.extract,
    image: page.pageimage ? await fetchImage(page.pageimage) : null,
    fetched_at: new Date().toISOString(),
  };
}

if (import.meta.main) {
  const [title, outDir = ".sources"] = process.argv.slice(2);
  if (!title) {
    console.error('Usage: node scripts/fetch-source.mts "<title>" [out-dir]');
    process.exit(1);
  }
  const source = await fetchSource(title);
  await mkdir(outDir, { recursive: true });
  const file = join(outDir, `${source.slug}.json`);
  await writeFile(file, JSON.stringify(source, null, 2));
  const words = source.text.split(/\s+/).length;
  console.log(
    `${file}  rev ${source.revision_id}  ${words} words  image: ${source.image ? `${source.image.license} (${source.image.author})` : "none"}`,
  );
}
