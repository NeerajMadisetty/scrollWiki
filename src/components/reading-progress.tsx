"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/** Thin progress bar and "X min left", tracking how far `#article-body` has been read. */
export function ReadingProgress({ minutes }: { minutes: number }) {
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
    <div className="sticky top-0 z-10 border-b border-border bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex h-11 max-w-[65ch] items-center justify-between px-4 text-xs font-medium text-muted">
        <Link href="/" className="-ml-2 flex min-h-11 items-center px-2 text-sm text-foreground">
          ← Feed
        </Link>
        <span aria-live="off">{left > 0 ? `${left} min left` : "Finished"}</span>
      </div>
      <div
        role="progressbar"
        aria-label="Reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        className="h-0.5 bg-accent origin-left"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}
