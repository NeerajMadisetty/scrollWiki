// Ranks an article's related picks. Every pick must be a link in the main text of the exact
// Wikipedia revision the article was written from.
// Usage: npm run related -- <slug>                       list the links to choose from
//        npm run related -- <slug> "<title>" "<title>"   save up to 10 picks, best first
//        npm run related -- <slug> --none                save no picks
// Saves source_page_id and related (page IDs and titles) in the article's frontmatter.

import { readFile, writeFile } from "node:fs/promises";

import { fetchLinks, resolveTitles } from "./fetch-source.mts";

const MAX_PICKS = 10;

const [slug, ...args] = process.argv.slice(2);
const none = args.includes("--none");
const picks = args.filter((a) => a !== "--none");
if (!slug || picks.length > MAX_PICKS || (none && picks.length > 0)) {
  console.error(`Usage: npm run related -- <slug> ["<title>" … up to ${MAX_PICKS}, best first | --none]`);
  process.exit(1);
}

const file = `content/articles/${slug}.md`;
const text = await readFile(file, "utf8");
const revision = text.match(/^source_revision_id: (\d+)$/m)?.[1];
if (!revision) throw new Error(`${file}: missing source_revision_id`);

const { page_id, links } = await fetchLinks(Number(revision));

if (picks.length === 0 && !none) {
  console.log(links.join("\n"));
  process.exit(0);
}

const linked = new Set(links);
const notLinked = picks.filter((p) => !linked.has(p));
if (notLinked.length) throw new Error(`Not linked from the source article: ${notLinked.join(", ")}`);

const resolved = picks.length ? await resolveTitles(picks) : [];
const ids = resolved.map((r) => r.page_id);
if (ids.includes(page_id)) throw new Error("An article can't be related to itself");
if (new Set(ids).size !== ids.length) throw new Error("Two picks lead to the same article");

// "|" can't appear in a Wikipedia title, so it is a safe separator.
const related = resolved.map((r) => `${r.page_id} ${r.title}`).join(" | ");
const added = `source_page_id: ${page_id}\n${related ? `related: ${related}\n` : ""}`;
const updated = text
  .replace(/^(?:source_page_id|related): .*\n/gm, "")
  .replace(/^source_revision_id: .*\n/m, (line) => line + added);
await writeFile(file, updated);
console.log(`${slug} (${page_id}): ${resolved.map((r) => r.title).join(" | ") || "no picks"}`);
