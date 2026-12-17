import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description: "What scrollWiki is, how its articles are made, and how they are licensed.",
};

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-[65ch] px-6 pt-[max(2.5rem,env(safe-area-inset-top))] pb-12">
      <header className="mb-8 text-center">
        <p className="smallcaps text-sm text-muted">Preface</p>
        <h1 className="mt-3 text-[2.25rem] font-medium leading-[1.1] [font-variation-settings:'opsz'_72]">
          About scrollWiki
        </h1>
        <span aria-hidden="true" className="fleuron mt-6">
          ❦
        </span>
      </header>
      <div className="book-prose opening">
        <p>
          scrollWiki is an endless feed of Wikipedia articles, each condensed into a four-minute
          read. Open the app, pick something interesting, finish it in one sitting,
          and tap straight into the next one.
        </p>

        <h2>How articles are made</h2>
        <p>
          Each article starts from a well-developed article on English Wikipedia, chosen by hand. An
          AI model condenses it to about 810–940 words, using only facts from the source text and
          paraphrasing rather than quoting. A person skims every article before it is published.
          Biographies of living people are left out.
        </p>
        <p>
          AI can still make mistakes. Every article links to the full Wikipedia article it came
          from, and to the exact revision that was used.
        </p>

        <h2>License</h2>
        <p>
          The article text is adapted from Wikipedia and is available under the{" "}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="license">
            Creative Commons Attribution-ShareAlike 4.0 License
          </a>
          . The text has been shortened and rewritten; each article credits its source and links
          to the list of its authors. Images come from Wikimedia Commons and are credited with
          their author and license.
        </p>
        <p>
          scrollWiki is an independent project. It is not affiliated with or endorsed by Wikipedia
          or the Wikimedia Foundation.
        </p>
      </div>
    </main>
  );
}
