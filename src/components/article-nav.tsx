"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import type { ArticleCard as Card } from "@/lib/types";
import { useVisitOrder } from "@/lib/use-visit-order";

/**
 * Previous and next articles in this visit's shuffled order (build order until
 * it is known). Both wrap around, so every article has a neighbour each way.
 */
export function ArticleNav({ cards, current }: { cards: Card[]; current: string }) {
  const order = useVisitOrder(cards.map((c) => c.slug)) ?? cards.map((c) => c.slug);
  const router = useRouter();

  const index = order.indexOf(current);
  const hasNeighbours = index !== -1 && order.length > 1;
  const prevSlug = hasNeighbours ? order[(index - 1 + order.length) % order.length] : null;
  const nextSlug = hasNeighbours ? order[(index + 1) % order.length] : null;
  const prev = cards.find((c) => c.slug === prevSlug);
  const next = cards.find((c) => c.slug === nextSlug);

  useEffect(() => {
    if (nextSlug) router.prefetch(`/article/${nextSlug}`);
    if (prevSlug) router.prefetch(`/article/${prevSlug}`);
  }, [router, nextSlug, prevSlug]);

  if (!prev || !next) return null;

  return (
    <nav aria-label="More articles" className="mt-12 grid grid-cols-2 gap-6 border-t border-border pt-8">
      <NavLink card={prev} direction="prev" />
      <NavLink card={next} direction="next" />
    </nav>
  );
}

function NavLink({ card, direction }: { card: Card; direction: "prev" | "next" }) {
  const isNext = direction === "next";
  return (
    <Link
      href={`/article/${card.slug}`}
      rel={direction}
      className={`group flex min-h-11 flex-col ${isNext ? "items-end text-right" : "items-start text-left"}`}
    >
      <span className="smallcaps text-sm text-muted">{isNext ? "Next ›" : "‹ Previous"}</span>
      <span className="mt-1 text-xl font-medium leading-snug [font-variation-settings:'opsz'_36] group-hover:text-accent group-active:text-accent">
        {card.title}
      </span>
    </Link>
  );
}
