"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * A book-style running head: back to contents, the article title, and time left,
 * with a hairline tracking how far `#article-body` has been read.
 */
export function ReadingProgress({ title, minutes }: { title: string; minutes: number }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const body = document.getElementById("article-body");
    if (!body) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = body.getBoundingClientRect();
      const readable = rect.height - window.innerHeight;
      const read = readable > 0 ? -rect.top / readable : rect.top <= 0 ? 1 : 0;
      setProgress(Math.min(1, Math.max(0, read)));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  const left = Math.ceil(minutes * (1 - progress));

  return (
    <div className="sticky top-0 z-10 bg-background/95 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto grid h-11 max-w-[65ch] grid-cols-[auto_1fr_auto] items-center gap-3 px-6 text-sm text-muted">
        <Link
          href="/"
          aria-label="Back to contents"
          className="smallcaps -ml-2 flex min-h-11 items-center px-2 text-foreground"
        >
          ‹ Contents
        </Link>
        <span className="truncate text-center italic">{title}</span>
        <span aria-live="off" className="smallcaps">
          {left > 0 ? `${left} min left` : "Finis"}
        </span>
      </div>
      <div className="h-px bg-border">
        <div
          role="progressbar"
          aria-label="Reading progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          className="h-px origin-left bg-accent"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </div>
  );
}
