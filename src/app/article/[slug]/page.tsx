import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Markdown from "react-markdown";

import { Attribution } from "@/components/attribution";
import { NextArticle } from "@/components/next-article";
import { ReadingProgress } from "@/components/reading-progress";
import { getArticle, getArticleCards } from "@/lib/articles";

export async function generateStaticParams() {
  const cards = await getArticleCards();
  // Cache Components needs at least one param; the placeholder renders notFound().
  if (cards.length === 0) return [{ slug: "__none__" }];
  return cards.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/article/[slug]">): Promise<Metadata> {
  const article = await getArticle((await params).slug);
  if (!article) return {};
  return {
    title: article.title,
    description: article.hook,
    openGraph: {
      title: article.title,
      description: article.hook,
      type: "article",
      images: article.image_url ? [article.image_url] : undefined,
    },
  };
}

export default function ArticlePage({ params }: PageProps<"/article/[slug]">) {
  // Prerendered articles render fully at build time. For any other slug the
  // params are only known at request time, so they're awaited inside Suspense.
  return (
    <Suspense>
      <ArticleContent params={params} />
    </Suspense>
  );
}

async function ArticleContent({ params }: Pick<PageProps<"/article/[slug]">, "params">) {
  const { slug } = await params;
  const [article, cards] = await Promise.all([getArticle(slug), getArticleCards()]);
  if (!article) notFound();

  return (
    <>
      <ReadingProgress minutes={article.reading_minutes} />
      <main className="mx-auto w-full max-w-[65ch] px-4 pt-6 pb-10">
        <article>
          <header className="mb-6">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              {article.reading_minutes} min read
            </p>
            <h1 className="mt-2 font-serif text-[2rem] font-bold leading-tight tracking-tight">
              {article.title}
            </h1>
            <p className="mt-3 text-lg leading-relaxed text-muted">{article.hook}</p>
          </header>

          {article.image_url && (
            <figure className="-mx-4 mb-8 sm:mx-0">
              <div className="relative aspect-[16/9] overflow-hidden bg-border/50 sm:rounded-2xl">
                <Image
                  src={article.image_url}
                  alt=""
                  fill
                  preload
                  sizes="(max-width: 640px) 100vw, 65ch"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-2 px-4 text-xs text-muted sm:px-0">
                {article.image_author}, {article.image_license}, via Wikimedia Commons
              </figcaption>
            </figure>
          )}

          <div id="article-body" className="article-prose prose font-serif dark:prose-invert">
            <Markdown>{article.body}</Markdown>
          </div>

          <Attribution article={article} />
        </article>

        <NextArticle cards={cards} current={article.slug} />
      </main>
    </>
  );
}
