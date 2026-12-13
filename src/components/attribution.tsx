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
    <footer className="mt-10 space-y-3 text-sm leading-relaxed text-muted [&_a]:underline [&_a]:decoration-border [&_a]:underline-offset-2">
      <a
        href={article.source_url}
        className="smallcaps mx-auto flex min-h-11 w-fit items-center px-4 text-base text-accent no-underline!"
      >
        Read the full article on Wikipedia ↗
      </a>
      <h2 className="smallcaps pt-2 text-center text-sm text-foreground">A note on sources</h2>
      <p className="hyphens-auto">
        Condensed by AI from the Wikipedia article{" "}
        <a href={article.source_url}>
          {article.source_title}
        </a>{" "}
        (
        {revisionUrl ? (
          <a href={revisionUrl}>
            revision used
          </a>
        ) : (
          "revision used"
        )}
        ,{" "}
        <a href={historyUrl}>
          authors
        </a>
        ). The text has been shortened and rewritten. It is available under the{" "}
        <a href={LICENSE_URL} rel="license">
          Creative Commons Attribution-ShareAlike 4.0 License
        </a>
        .
      </p>
      {article.image_url && (
        <p className="hyphens-auto">
          Image:{" "}
          <a href={article.image_source_url!}>
            {article.image_author}
          </a>
          , {article.image_license}, via Wikimedia Commons.
        </p>
      )}
      {reportUrl && (
        <p>
          <a
            href={`${reportUrl}${reportUrl.includes("?") ? "&" : "?"}article=${encodeURIComponent(article.slug)}`}
          >
            Report an issue with this article
          </a>
        </p>
      )}
    </footer>
  );
}
