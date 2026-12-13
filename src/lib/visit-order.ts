// The feed is shuffled once per visit (browser session) and the order is kept
// in sessionStorage, so going back to the feed and "Next article" both follow it.

const ORDER_KEY = "scrollwiki:order";

function read<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage unavailable (private mode, quota): the order just won't persist.
  }
}

function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Returns this visit's order of slugs, creating it on first call. Slugs added
 * since the order was saved are shuffled in at the end; removed ones are dropped.
 */
export function getVisitOrder(slugs: string[]): string[] {
  const known = new Set(slugs);
  const stored = read<string[]>(ORDER_KEY) ?? [];
  const saved = stored.filter((s) => known.has(s));
  const seen = new Set(saved);
  const added = slugs.filter((s) => !seen.has(s));
  const order = [...saved, ...shuffle(added)];
  if (order.length !== stored.length || added.length > 0) write(ORDER_KEY, order);
  return order;
}

const SHOWN_KEY = "scrollwiki:shown";

/** How many feed cards were rendered, so going back restores the same list length. */
export function getShownCount(fallback: number): number {
  return read<number>(SHOWN_KEY) ?? fallback;
}

export function setShownCount(count: number) {
  write(SHOWN_KEY, count);
}
