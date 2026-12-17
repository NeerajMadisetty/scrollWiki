import Link from "next/link";

import type { ArticleCard as Card } from "@/lib/types";

/** Up to three related articles; nothing at all when there are none. */
export function FurtherReading({ cards }: { cards: Card[] }) {
  if (cards.length === 0) return null;

  return (
    <section
      aria-labelledby="further-reading"
      className="mt-12 border-t border-border pt-8 text-center"
    >
      <h2 id="further-reading" className="smallcaps text-base text-muted">
        Further reading
      </h2>
      <ul className="mt-5 space-y-6">
        {cards.map((card) => (
          <li key={card.slug}>
            <Link href={`/article/${card.slug}`} className="group block">
              <span className="block text-xl font-medium leading-snug [font-variation-settings:'opsz'_36] group-hover:text-accent group-active:text-accent">
                {card.title}
              </span>
              <span className="mx-auto mt-1 block max-w-[34ch] italic leading-relaxed text-muted">
                {card.hook}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
