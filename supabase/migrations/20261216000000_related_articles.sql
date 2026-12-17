-- Related articles: each article's ranked picks from the links in its Wikipedia source.
-- A target may not be in scrollWiki yet, so it is identified by Wikipedia page ID, not a
-- foreign key; the suggestion appears once an article with that page ID is published.

alter table public.articles add column source_page_id bigint unique;

create table public.article_links (
  article_id      uuid not null references public.articles (id) on delete cascade,
  target_page_id  bigint not null,
  target_title    text not null,
  rank            smallint not null check (rank between 1 and 10),
  primary key (article_id, target_page_id),
  unique (article_id, rank)
);

-- Suggestions work both ways, so links are also looked up by target.
create index article_links_target_idx on public.article_links (target_page_id);

alter table public.article_links enable row level security;
grant select on public.article_links to anon, authenticated;
grant all on public.article_links to service_role;

create policy "Links of published articles are public"
  on public.article_links for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.articles a
      where a.id = article_id and a.status = 'published'
    )
  );
