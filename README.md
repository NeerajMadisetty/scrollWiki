# scrollWiki

A mobile-first web app with an endless feed of Wikipedia articles, each condensed by AI into a 4-minute read.

Stack: Next.js (App Router, Cache Components) · Tailwind CSS · Supabase Postgres · Netlify.

## Develop

```sh
npm install
cp .env.example .env.local   # optional: without Supabase keys the app reads content/articles.json
npm run dev
```

## Database

The schema lives in `supabase/migrations/`. Apply it to a Supabase project with:

```sh
npx supabase link --project-ref <ref>
npx supabase db push
```

Anyone can read published articles; only the service role (the generation script) can write.

## Articles

Each article is a Markdown file in `content/articles/`, condensed from one Wikipedia revision into a
4-minute read (810–940 words). Frontmatter records the source revision and the Commons image credit.

```sh
npm run fetch-source -- "Octopus"      # fetch text, revision and lead image into .sources/
npm run related -- octopus             # list the source's links; add titles, best first, to save up to 10 picks
npm run articles                       # validate every article and rebuild content/articles.json
npm run publish-articles               # upsert into Supabase; new ones are drafts, existing keep their status (add -- --publish to publish)
```

## Further reading

Each article ends with 0–3 suggestions. `related` in its frontmatter ranks up to 10 links from its
Wikipedia source, identified by page ID, and they may point to articles scrollWiki doesn't have yet.
Readers see the best-ranked ones that are published, then articles that picked this one.
`npm test` covers the selection.

## How pages are built

The feed (`/`) and every article (`/article/[slug]`) are prerendered at build time from Supabase, so
readers only load static pages from the CDN. Rebuild the site after publishing new articles.
The feed is shuffled in the browser once per visit (kept in `sessionStorage`), and "Next article"
follows that order.

## Deploy

Netlify builds and deploys every push to `main` (build settings are in `netlify.toml`).
The site needs `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` set in Netlify.
Articles are read at build time, so after publishing articles, trigger a new deploy.

## Icons

`node scripts/make-icons.mjs` regenerates the favicon, Apple touch icon and PWA icons.
