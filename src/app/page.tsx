import { Feed } from "@/components/feed";
import { getArticleCards } from "@/lib/articles";

export default async function FeedPage() {
  const cards = await getArticleCards();

  return (
    <main className="mx-auto w-full max-w-xl px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-8">
      <header className="mb-5 flex items-baseline justify-between">
        <h1 className="font-serif text-2xl font-bold tracking-tight">scrollWiki</h1>
        <p className="text-sm text-muted">{cards.length} reads</p>
      </header>
      {cards.length === 0 ? (
        <p className="text-muted">No articles yet.</p>
      ) : (
        <Feed cards={cards} />
      )}
    </main>
  );
}
