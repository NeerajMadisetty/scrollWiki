"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import Link from "next/link";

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
    <Link
      href={`/article/${next.slug}`}
      className="group mt-12 block border-t border-border pt-8 pb-2 text-center"
    >
      <p className="smallcaps text-sm text-muted">Turn the page</p>
      <p className="mt-2 text-2xl font-medium leading-tight [font-variation-settings:'opsz'_48] group-hover:text-accent group-active:text-accent">
        {next.title}
      </p>
      <p className="mx-auto mt-2 max-w-[34ch] italic leading-relaxed text-muted">{next.hook}</p>
      <span aria-hidden="true" className="mt-3 block text-2xl text-accent">
        →
      </span>
    </Link>
  );
}
