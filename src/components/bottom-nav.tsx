"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

const ITEMS = [
  { href: "/", label: "Feed", icon: FeedIcon },
  { href: "/about", label: "About", icon: AboutIcon },
] as const;

export function BottomNav() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      {/* The current path is only known at request time for pages that weren't prerendered. */}
      <Suspense fallback={<NavItems pathname={null} />}>
        <CurrentNavItems />
      </Suspense>
    </nav>
  );
}

function CurrentNavItems() {
  return <NavItems pathname={usePathname()} />;
}

function NavItems({ pathname }: { pathname: string | null }) {
  return (
    <ul className="mx-auto flex h-(--nav-height) max-w-md">
      {ITEMS.map(({ href, label, icon: Icon }) => {
        const active =
          pathname !== null &&
          (href === "/"
            ? pathname === "/" || pathname.startsWith("/article/")
            : pathname.startsWith(href));
        return (
          <li key={href} className="flex-1">
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex h-full min-h-11 flex-col items-center justify-center gap-0.5 text-xs font-medium ${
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
  );
}

function FeedIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <rect x="4" y="3" width="16" height="7" rx="1.5" />
      <rect x="4" y="14" width="16" height="7" rx="1.5" />
    </svg>
  );
}

function AboutIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 7.5v.01" />
    </svg>
  );
}
