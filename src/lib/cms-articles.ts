import { supabase } from "@/integrations/supabase/client";

export type CmsArticleStatus = "draft" | "pending" | "published";

export type CmsContentType = "blog" | "article" | "story";

export type CmsArticle = {
  id: string;
  slug: string;
  title: string;
  seo_title?: string | null;
  short_title?: string | null;
  meta_description?: string | null;
  og_image?: string | null;
  excerpt: string;
  body: string;
  category: string;
  content_type: CmsContentType;
  analytics_topic?: string | null;
  analytics_format?: string | null;
  analytics_tone?: string | null;
  word_count?: number;
  length_band?: string;
  topic_slug: string | null;
  image_url: string | null;
  image_caption: string | null;
  additional_images: string[];
  editor_name: string | null;
  display_date: string | null;
  status: CmsArticleStatus;
  author_id: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export const CONTENT_TYPES: { value: CmsContentType; label: string; short: string }[] = [
  { value: "blog", label: "Blog / בלוג", short: "Blog · בלוג" },
  { value: "article", label: "Article / מאמר", short: "Article · מאמר" },
  { value: "story", label: "Story / סיפור", short: "Story · סיפור" },
];

// Admin (bilingual) — kept for the admin tables/forms.
export const CONTENT_TYPE_LABEL: Record<CmsContentType, string> = Object.fromEntries(
  CONTENT_TYPES.map((c) => [c.value, c.short]),
) as Record<CmsContentType, string>;

// Public display — single language, picked by site language.
export const CONTENT_TYPE_I18N: Record<CmsContentType, { en: string; he: string; fr: string }> = {
  blog: { en: "Blog", he: "בלוג", fr: "Blog" },
  article: { en: "Article", he: "מאמר", fr: "Article" },
  story: { en: "Story", he: "סיפור", fr: "Récit" },
};

export const getContentTypeLabel = (type: CmsContentType, lang: string): string => {
  const l = lang?.toLowerCase() ?? "";
  const key: "en" | "he" | "fr" = l.startsWith("he") ? "he" : l.startsWith("fr") ? "fr" : "en";
  return CONTENT_TYPE_I18N[type]?.[key] ?? type;
};



// The three topic categories map to the main topic landing pages.
// "Library" means the article lives in the main library only — no topic page.
export const ARTICLE_CATEGORIES = [
  "Redemption & Messiah",
  "770",
  "7 Noahide Laws",
  "Library",
];

// Map a category to its topic landing slug (if any).
export const CATEGORY_TO_TOPIC_SLUG: Record<string, string | null> = {
  "Redemption & Messiah": "moshiach",
  "770": "770",
  "7 Noahide Laws": "seven-laws",
  Library: null,
};

export const TOPIC_OPTIONS: { value: string; label: string }[] = [
  { value: "", label: "— Library only —" },
  { value: "770", label: "770" },
  { value: "moshiach", label: "Redemption & Messiah" },
  { value: "seven-laws", label: "Seven Noahide Laws" },
];

export const STATUS_LABELS: Record<CmsArticleStatus, string> = {
  draft: "Draft",
  pending: "Pending approval",
  published: "Published",
};

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

export const fetchPublishedArticles = async (): Promise<CmsArticle[]> => {
  const { data, error } = await supabase
    .from("cms_articles")
    .select("*")
    .eq("status", "published")
    .order("published_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as CmsArticle[];
};
