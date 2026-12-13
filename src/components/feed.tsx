"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { ArticleCard } from "@/components/article-card";
import type { ArticleCard as Card } from "@/lib/types";
import { useVisitOrder } from "@/lib/use-visit-order";
import { getShownCount, setShownCount } from "@/lib/visit-order";

const PAGE_SIZE = 20;
const noopSubscribe = () => () => {};

export function Feed({ cards }: { cards: Card[] }) {
  const order = useVisitOrder(cards.map((c) => c.slug));
  const storedCount = useSyncExternalStore(
    noopSubscribe,
    () => getShownCount(PAGE_SIZE),
    () => PAGE_SIZE,
  );
  const [count, setCount] = useState<number | null>(null);
  const shown = Math.min(count ?? storedCount, cards.length);

  const bySlug = new Map(cards.map((c) => [c.slug, c]));
  const ordered = order
    ? order.map((slug) => bySlug.get(slug)!)
    : cards;

  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinel.current;
    if (!el || shown >= cards.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        const next = Math.min(shown + PAGE_SIZE, cards.length);
        setCount(next);
        setShownCount(next);
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shown, cards.length]);

  return (
    <>
      {/* Until the shuffled order is known the list stays hidden, so it never visibly reorders. */}
      <ol
        className={`feed-list flex flex-col ${order ? "" : "invisible"}`}
        aria-busy={order ? undefined : true}
      >
        {ordered.slice(0, shown).map((card, i) => (
          <li key={card.slug}>
            {i > 0 && (
              <span aria-hidden="true" className="fleuron my-8">
                ⁂
              </span>
            )}
            <ArticleCard card={card} number={i + 1} />
          </li>
        ))}
      </ol>
      <noscript>
        <style>{`.feed-list{visibility:visible}`}</style>
      </noscript>
      <div ref={sentinel} aria-hidden="true" />
    </>
  );
}
