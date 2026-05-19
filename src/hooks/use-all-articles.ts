import { useMemo } from "react";
import { articles as staticArticles } from "@/data/articles";
import { usePublishedArticles } from "@/hooks/use-published-articles";
import type { ArticleCardData } from "@/components/ArticleCard";

export type AllArticleItem = ArticleCardData & {
  category: string;
  publishedAt: string;
};

/**
 * Merge published CMS articles with the built-in static articles, dedupe by id,
 * and sort by publishedAt descending (newest first).
 */
export const useAllArticles = () => {
  const { articles: cmsArticles, loading } = usePublishedArticles();

  const all = useMemo<AllArticleItem[]>(() => {
    const cms: AllArticleItem[] = cmsArticles.map((a) => ({
      id: a.slug,
      href: `/articles/${a.slug}`,
      title: a.title,
      excerpt: a.excerpt,
      image: a.image_url || "/placeholder.svg",
      category: a.category,
      date: a.display_date || "",
      publishedAt: a.published_at || a.created_at,
    }));
    const seen = new Set(cms.map((c) => c.id));
    const seed: AllArticleItem[] = staticArticles
      .filter((a) => !seen.has(a.id))
      .map((a) => ({
        id: a.id,
        href: `/articles/${a.id}`,
        title: a.title,
        excerpt: a.excerpt,
        image: a.image,
        category: a.category,
        date: a.date,
        publishedAt: a.publishedAt,
      }));
    return [...cms, ...seed].sort(
      (a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt),
    );
  }, [cmsArticles]);

  return { all, loading };
};
