import Image from "next/image";
import Link from "next/link";

import type { ArticleCard as Card } from "@/lib/types";

/** An entry in the contents: title, a framed plate, hook and reading time. */
export function ArticleCard({ card }: { card: Card }) {
  return (
    <Link href={`/article/${card.slug}`} className="group block py-2 text-center">
      <h2 className="text-[1.65rem] font-medium leading-tight [font-variation-settings:'opsz'_48] group-hover:text-accent group-active:text-accent">
        {card.title}
      </h2>
      <div className="plate mx-auto mt-4">
        <CardImage card={card} />
      </div>
      <p className="mx-auto mt-4 max-w-[34ch] text-[1.05rem] italic leading-relaxed text-muted">
        {card.hook}
      </p>
      <p className="smallcaps mt-2 text-sm text-muted">
        {card.reading_minutes} minute read
      </p>
    </Link>
  );
}

function CardImage({ card }: { card: Card }) {
  if (!card.image_url) {
    // No Commons image: an engraved-style initial instead.
    return (
      <div
        aria-hidden="true"
        className="flex aspect-[16/9] items-center justify-center border border-border/70 text-7xl font-medium text-accent [font-variation-settings:'opsz'_72]"
      >
        {card.title.charAt(0)}
      </div>
    );
  }
  return (
    <div className="relative aspect-[16/9] bg-border/40">
      <Image
        src={card.image_url}
        alt=""
        fill
        sizes="(max-width: 640px) 100vw, 640px"
        className="object-cover sepia-[.12]"
      />
    </div>
  );
}
