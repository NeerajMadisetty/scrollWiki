export const MAX_RELATED = 3;

/**
 * The 0–3 articles to suggest after reading `slug`: its own picks first, then
 * articles that picked it. Both lists hold only published articles, best first.
 */
export function pickRelated<T extends { slug: string }>(
  slug: string,
  own: T[],
  incoming: T[],
): T[] {
  const seen = new Set([slug]);
  const picked: T[] = [];
  for (const card of [...own, ...incoming]) {
    if (picked.length === MAX_RELATED) break;
    if (seen.has(card.slug)) continue;
    seen.add(card.slug);
    picked.push(card);
  }
  return picked;
}
