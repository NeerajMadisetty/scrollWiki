-- scrollWiki MVP schema: articles, topics, article_topics.
-- Public can read published articles; only the service role (generation script) writes.

create extension if not exists pgcrypto;

-- Articles ------------------------------------------------------------------

create table public.articles (
  id                   uuid primary key default gen_random_uuid(),
  slug                 text not null unique,
  title                text not null,
  hook                 text not null,
  body                 text not null,               -- Markdown, ~1,050–1,250 words (5-minute read)
  reading_minutes      integer not null check (reading_minutes > 0),
  image_url            text,                        -- Wikimedia Commons only
  image_author         text,
  image_license        text,
  image_source_url     text,
  source_title         text not null,
  source_url           text not null,
  source_revision_id   bigint not null,
  model                text not null,
  status               text not null default 'draft'
                         check (status in ('draft', 'published', 'hidden')),
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  -- An image is stored only together with its credit.
  constraint articles_image_credit check (
    image_url is null
    or (image_author is not null and image_license is not null and image_source_url is not null)
  )
);

create index articles_status_idx on public.articles (status);

create function public.set_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger articles_set_updated_at
  before update on public.articles
  for each row execute function public.set_updated_at();

-- Topics --------------------------------------------------------------------

create table public.topics (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique,
  name       text not null,
  parent_id  uuid references public.topics (id) on delete restrict
);

create index topics_parent_id_idx on public.topics (parent_id);

create table public.article_topics (
  article_id uuid not null references public.articles (id) on delete cascade,
  topic_id   uuid not null references public.topics (id) on delete cascade,
  primary key (article_id, topic_id)
);

create index article_topics_topic_id_idx on public.article_topics (topic_id);

-- Row-level security --------------------------------------------------------
-- No insert/update/delete policies: only the service role, which bypasses RLS, can write.

alter table public.articles enable row level security;
alter table public.topics enable row level security;
alter table public.article_topics enable row level security;

create policy "Published articles are public"
  on public.articles for select
  to anon, authenticated
  using (status = 'published');

create policy "Topics are public"
  on public.topics for select
  to anon, authenticated
  using (true);

create policy "Topics of published articles are public"
  on public.article_topics for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.articles a
      where a.id = article_id and a.status = 'published'
    )
  );

-- Starting topic list (top level only) --------------------------------------

insert into public.topics (slug, name) values
  ('science', 'Science'),
  ('nature', 'Nature'),
  ('space', 'Space'),
  ('mathematics', 'Mathematics'),
  ('technology', 'Technology'),
  ('health', 'Health & Medicine'),
  ('history', 'History'),
  ('geography', 'Geography & Places'),
  ('arts', 'Arts & Literature'),
  ('music-film', 'Music & Film'),
  ('society', 'Society & Culture'),
  ('philosophy-religion', 'Philosophy & Religion');
