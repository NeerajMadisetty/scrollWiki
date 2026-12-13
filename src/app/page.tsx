import { Feed } from "@/components/feed";
import { getArticleCards } from "@/lib/articles";

export default async function FeedPage() {
  const cards = await getArticleCards();

  return (
    <main className="mx-auto w-full max-w-xl px-6 pt-[max(2.5rem,env(safe-area-inset-top))] pb-12">
      {/* Title page */}
      <header className="mb-10 text-center">
        <h1 className="smallcaps text-[2.4rem] font-medium leading-none [font-variation-settings:'opsz'_72]">
          scrollWiki
        </h1>
        <p className="mt-3 italic text-muted">Short readings from Wikipedia</p>
        <span aria-hidden="true" className="fleuron mt-5">
          ❦
        </span>
        <p className="smallcaps mt-5 text-sm text-muted">
          {cards.length} articles · four minutes each
        </p>
      </header>
      {cards.length === 0 ? (
        <p className="text-center italic text-muted">No articles yet.</p>
      ) : (
        <Feed cards={cards} />
      )}
    </main>
  );
}
