export type Article = {
  slug: string;
  title: string;
  hook: string;
  body: string;
  reading_minutes: number;
  image_url: string | null;
  image_author: string | null;
  image_license: string | null;
  image_source_url: string | null;
  source_title: string;
  source_url: string;
  source_revision_id: number;
};

/** The fields a feed card needs; article bodies never ship with the feed. */
export type ArticleCard = Pick<
  Article,
  "slug" | "title" | "hook" | "reading_minutes" | "image_url"
>;
