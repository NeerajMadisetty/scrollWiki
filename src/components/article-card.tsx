import Image from "next/image";
import Link from "next/link";

import type { ArticleCard as Card } from "@/lib/types";

export function ArticleCard({ card }: { card: Card }) {
  return (
    <Link
      href={`/article/${card.slug}`}
      className="group block overflow-hidden rounded-2xl border border-border bg-surface transition-colors active:bg-border/40"
    >
      <CardImage card={card} />
      <div className="p-4">
        <h2 className="font-serif text-xl font-semibold leading-snug group-hover:text-accent">
          {card.title}
        </h2>
        <p className="mt-1.5 text-[0.95rem] leading-relaxed text-muted">{card.hook}</p>
        <p className="mt-3 text-xs font-medium uppercase tracking-wide text-muted">
          {card.reading_minutes} min read
        </p>
      </div>
    </Link>
  );
}

function CardImage({ card }: { card: Card }) {
  if (!card.image_url) {
    return (
      <div
        aria-hidden="true"
        className="flex aspect-[16/9] items-center justify-center bg-gradient-to-br from-accent/25 to-accent/5 font-serif text-6xl text-accent/70"
      >
        {card.title.charAt(0)}
      </div>
    );
  }
  return (
    <div className="relative aspect-[16/9] bg-border/50">
      <Image
        src={card.image_url}
        alt=""
        fill
        sizes="(max-width: 640px) 100vw, 640px"
        className="object-cover"
      />
    </div>
  );
}
