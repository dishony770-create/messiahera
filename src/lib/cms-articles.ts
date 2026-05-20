import { supabase } from "@/integrations/supabase/client";

export type CmsArticleStatus = "draft" | "pending" | "published";

export type CmsArticle = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category: string;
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

export const ARTICLE_CATEGORIES = [
  "Redemption & Messiah",
  "7 Noahide Laws",
  "Rebbe's Teachings",
  "Current Events",
  "Stories",
  "Weekly Essays",
];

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
