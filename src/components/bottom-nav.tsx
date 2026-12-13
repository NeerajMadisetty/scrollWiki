"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

const ITEMS = [
  { href: "/", label: "Contents", icon: FeedIcon },
  { href: "/about", label: "About", icon: AboutIcon },
] as const;

export function BottomNav() {
  // The current path is only known at request time for pages that weren't prerendered.
  return (
    <Suspense fallback={<Nav pathname={null} />}>
      <CurrentNav />
    </Suspense>
  );
}

function CurrentNav() {
  return <Nav pathname={usePathname()} />;
}

function Nav({ pathname }: { pathname: string | null }) {
  // While reading, the page is the whole screen; the running head links back to the feed.
  if (pathname?.startsWith("/article/")) return null;

  return (
    <>
      <div aria-hidden="true" className="h-[calc(var(--nav-height)+env(safe-area-inset-bottom))] shrink-0" />
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
      >
        <ul className="mx-auto flex h-(--nav-height) max-w-md">
          {ITEMS.map(({ href, label, icon: Icon }) => {
            const active =
              pathname !== null &&
              (href === "/" ? pathname === "/" : pathname.startsWith(href));
            return (
              <li key={href} className="flex-1">
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`smallcaps flex h-full min-h-11 flex-col items-center justify-center gap-0.5 text-sm ${
                    active ? "text-accent" : "text-muted"
                  }`}
                >
                  <Icon />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}

function FeedIcon() {
  // An open book.
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z" />
      <path d="M12 6.5v13" />
    </svg>
  );
}

function AboutIcon() {
  // A quill.
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 4C13 4 8 9 6.5 16.5L5 20" />
      <path d="M20 4c0 6-4 10.5-10.5 11.5" />
      <path d="M9 12.5h5" />
    </svg>
  );
}
