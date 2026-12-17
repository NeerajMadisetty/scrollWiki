// Fetches a Wikipedia article's plain text, page and revision IDs, main-text links and
// lead image (Commons only).
// Usage: node scripts/fetch-source.mts "<title>" [out-dir]
// Writes <out-dir>/<slug>.json (default: .sources/), the input for condensing.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const API = "https://en.wikipedia.org/w/api.php";
const USER_AGENT = "scrollWiki/0.1 (https://github.com/NeerajMadisetty/scrollWiki)";
const MAX_ATTEMPTS = 4;
const MAX_RETRY_WAIT_SECONDS = 120;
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
  page_id: number;
  revision_id: number;
  /** Titles linked from the main text, in order of appearance. */
  links: string[];
  text: string;
  image: SourceImage | null;
  fetched_at: string;
};

type ApiPage = {
  pageid: number;
  title: string;
  missing?: boolean;
  extract?: string;
  pageimage?: string;
  pageprops?: { disambiguation?: string };
  revisions?: { revid: number }[];
  imagerepository?: string;
  imageinfo?: {
    thumburl?: string;
    url: string;
    descriptionurl: string;
    extmetadata?: Record<string, { value: string }>;
  }[];
};

async function request<T>(params: Record<string, string>): Promise<T> {
  const url = new URL(API);
  const all = { format: "json", formatversion: "2", ...params };
  for (const [k, v] of Object.entries(all)) url.searchParams.set(k, v);
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
    if (res.ok) return (await res.json()) as T;
    // Rate limited: wait as long as Wikipedia asks, then try again.
    const wait = Number(res.headers.get("retry-after")) || 30;
    if (res.status !== 429 || attempt === MAX_ATTEMPTS || wait > MAX_RETRY_WAIT_SECONDS) {
      throw new Error(`Wikipedia API ${res.status} for ${url}`);
    }
    console.error(`Rate limited by Wikipedia; waiting ${wait}s`);
    await new Promise((resolve) => setTimeout(resolve, wait * 1000));
  }
}

async function query(params: Record<string, string>): Promise<ApiPage[]> {
  const body = await request<{ query?: { pages: ApiPage[] } }>({ action: "query", ...params });
  return body.query?.pages ?? [];
}

/** Titles linked from an article's main text, without references or navigation boxes. */
function mainTextLinks(wikitext: string): string[] {
  const main = wikitext
    .replace(/<!--[\s\S]*?-->/g, "")
    .split(
      /\n==\s*(?:Notes|References|Notes and references|Footnotes|Citations|External links)\s*==/i,
    )[0];
  const titles = [...main.matchAll(/\[\[([^\]|#]+)/g)]
    .map((m) => m[1].replace(/&nbsp;|_/g, " ").trim())
    .filter(
      (t) => t && !/^:|^(?:file|image|category|wikt|s|wikipedia|template|portal|help):/i.test(t),
    )
    .map((t) => t[0].toUpperCase() + t.slice(1));
  return [...new Set(titles)];
}

export async function fetchLinks(
  revisionId: number,
): Promise<{ page_id: number; links: string[] }> {
  const { parse } = await request<{ parse?: { pageid: number; wikitext: string } }>({
    action: "parse",
    oldid: String(revisionId),
    prop: "wikitext",
  });
  if (!parse) throw new Error(`Wikipedia revision not found: ${revisionId}`);
  return { page_id: parse.pageid, links: mainTextLinks(parse.wikitext) };
}

/** Follows redirects and returns each title's article, in the order given (at most 50). */
export async function resolveTitles(
  titles: string[],
): Promise<{ page_id: number; title: string }[]> {
  type Alias = { from: string; to: string };
  const { query: result } = await request<{
    query: { normalized?: Alias[]; redirects?: Alias[]; pages: ApiPage[] };
  }>({
    action: "query",
    titles: titles.join("|"),
    redirects: "1",
    prop: "pageprops",
    ppprop: "disambiguation",
  });
  const aliases = new Map(
    [...(result.normalized ?? []), ...(result.redirects ?? [])].map((a) => [a.from, a.to]),
  );
  return titles.map((title) => {
    let target = title;
    for (let hops = 0; aliases.has(target) && hops < 5; hops++) target = aliases.get(target)!;
    const page = result.pages.find((p) => p.title === target);
    if (!page || page.missing) throw new Error(`Wikipedia article not found: ${title}`);
    if (page.pageprops?.disambiguation !== undefined) {
      throw new Error(`"${title}" is a disambiguation page`);
    }
    return { page_id: page.pageid, title: page.title };
  });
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
  const revisionId = page.revisions[0].revid;
  const { links } = await fetchLinks(revisionId);

  return {
    title: page.title,
    slug: slugify(page.title),
    url: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title.replaceAll(" ", "_"))}`,
    page_id: page.pageid,
    revision_id: revisionId,
    links,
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
    `${file}  rev ${source.revision_id}  ${words} words  ${source.links.length} links  image: ${source.image ? `${source.image.license} (${source.image.author})` : "none"}`,
  );
}
