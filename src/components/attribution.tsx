import type { Article } from "@/lib/types";

const LICENSE_URL = "https://creativecommons.org/licenses/by-sa/4.0/";

function wikiTitleParam(article: Article) {
  return encodeURIComponent(article.source_title.replaceAll(" ", "_"));
}

/** CC BY-SA 4.0 attribution: source, authors (history), changes made, license. */
export function Attribution({ article }: { article: Article }) {
  const historyUrl = `https://en.wikipedia.org/w/index.php?title=${wikiTitleParam(article)}&action=history`;
  const revisionUrl =
    article.source_revision_id > 0
      ? `https://en.wikipedia.org/w/index.php?title=${wikiTitleParam(article)}&oldid=${article.source_revision_id}`
      : null;
  const reportUrl = process.env.NEXT_PUBLIC_REPORT_ISSUE_URL;

  return (
    <footer className="mt-12 space-y-4 border-t border-border pt-6 text-sm leading-relaxed text-muted">
      <a
        href={article.source_url}
        className="flex min-h-11 items-center justify-center rounded-xl border border-border bg-surface px-4 font-medium text-foreground"
      >
        Read the full article on Wikipedia ↗
      </a>
      <p>
        Condensed by AI from the Wikipedia article{" "}
        <a href={article.source_url} className="underline">
          {article.source_title}
        </a>{" "}
        (
        {revisionUrl ? (
          <a href={revisionUrl} className="underline">
            revision used
          </a>
        ) : (
          "revision used"
        )}
        ,{" "}
        <a href={historyUrl} className="underline">
          authors
        </a>
        ). The text has been shortened and rewritten. It is available under the{" "}
        <a href={LICENSE_URL} className="underline" rel="license">
          Creative Commons Attribution-ShareAlike 4.0 License
        </a>
        .
      </p>
      {article.image_url && (
        <p>
          Image:{" "}
          <a href={article.image_source_url!} className="underline">
            {article.image_author}
          </a>
          , {article.image_license}, via Wikimedia Commons.
        </p>
      )}
      {reportUrl && (
        <p>
          <a
            href={`${reportUrl}${reportUrl.includes("?") ? "&" : "?"}article=${encodeURIComponent(article.slug)}`}
            className="underline"
          >
            Report an issue with this article
          </a>
        </p>
      )}
    </footer>
  );
}
