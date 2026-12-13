"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { ArticleCard } from "@/components/article-card";
import type { ArticleCard as Card } from "@/lib/types";
import { useVisitOrder } from "@/lib/use-visit-order";

/** The following card in this visit's shuffled order (build order until it is known). */
export function NextArticle({ cards, current }: { cards: Card[]; current: string }) {
  const order = useVisitOrder(cards.map((c) => c.slug)) ?? cards.map((c) => c.slug);
  const router = useRouter();

  const index = order.indexOf(current);
  const nextSlug = order.length > 1 ? order[(index + 1) % order.length] : null;
  const next = cards.find((c) => c.slug === nextSlug);

  useEffect(() => {
    if (nextSlug) router.prefetch(`/article/${nextSlug}`);
  }, [router, nextSlug]);

  if (!next) return null;

  return (
    <section aria-labelledby="next-article" className="mt-10">
      <h2 id="next-article" className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">
        Next article
      </h2>
      <ArticleCard card={next} />
    </section>
  );
}
