import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Markdown from "react-markdown";

import { Attribution } from "@/components/attribution";
import { ArticleNav } from "@/components/article-nav";
import { FurtherReading } from "@/components/further-reading";
import { ReadingProgress } from "@/components/reading-progress";
import { getArticle, getArticleCards, getRelatedCards } from "@/lib/articles";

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
  const [article, cards, related] = await Promise.all([
    getArticle(slug),
    getArticleCards(),
    getRelatedCards(slug),
  ]);
  if (!article) notFound();

  return (
    <>
      <ReadingProgress title={article.title} minutes={article.reading_minutes} />
      <main className="mx-auto w-full max-w-[65ch] px-6 pt-10 pb-14">
        <article>
          <header className="mb-8 text-center">
            <h1 className="text-[2.25rem] font-medium leading-[1.1] [font-variation-settings:'opsz'_72]">
              {article.title}
            </h1>
            <p className="mx-auto mt-4 max-w-[32ch] text-lg italic leading-relaxed text-muted">
              {article.hook}
            </p>
            <span aria-hidden="true" className="fleuron mt-6">
              ❦
            </span>
          </header>

          {article.image_url && (
            <figure className="mb-10">
              <div className="plate">
                <div className="relative aspect-[16/9] bg-border/40">
                  <Image
                    src={article.image_url}
                    alt=""
                    fill
                    preload
                    sizes="(max-width: 640px) 100vw, 65ch"
                    className="object-cover sepia-[.12]"
                  />
                </div>
              </div>
              <figcaption className="mt-2 text-center text-xs italic text-muted">
                {article.image_author}, {article.image_license}, via Wikimedia Commons
              </figcaption>
            </figure>
          )}

          <div id="article-body" className="book-prose opening">
            <Markdown>{article.body}</Markdown>
          </div>

          <span aria-hidden="true" className="fleuron mt-10">
            ❦
          </span>

          <Attribution article={article} />
        </article>

        <FurtherReading cards={related} />
        <ArticleNav cards={cards} current={article.slug} />
      </main>
    </>
  );
}
