import { usePagesSeo } from "@/hooks/use-page-seo";
import { useTranslation } from "react-i18next";
import { useMemo } from "react";
import { articles as staticArticles } from "@/data/articles";
import { usePublishedArticles } from "@/hooks/use-published-articles";
import { useArticleViewCounts } from "@/hooks/use-article-views";
import { articleReadingMinutes } from "@/lib/reading-time";
import type { ArticleCardData } from "@/components/ArticleCard";
import type { CmsContentType } from "@/lib/cms-articles";

export type AllArticleItem = ArticleCardData & {
  category: string;
  headline: string;
  contentType?: CmsContentType;
  publishedAt: string;
};

/**
 * Merge published CMS articles with the built-in static articles, dedupe by id,
 * and sort by publishedAt descending (newest first).
 */
export const useAllArticles = () => {
  const { articles: cmsArticles, loading } = usePublishedArticles();
  const {data:pageSeo}=usePagesSeo();
  const {i18n}=useTranslation();
  const lang=i18n.language.startsWith("he")?"he":i18n.language.startsWith("fr")?"fr":"en";
  const { counts } = useArticleViewCounts();

  const all = useMemo<AllArticleItem[]>(() => {
    const cms: AllArticleItem[] = cmsArticles.map((a) => ({
      id: a.slug,
      href: `/articles/${a.slug}`,
      headline: a.title,
      title: a.short_title?.trim() || a.title,
      excerpt: a.excerpt,
      image: a.image_url || "/placeholder.svg",
      category: a.category,
      contentType: a.content_type,
      date: a.display_date || "",
      publishedAt: a.published_at || a.created_at,
      readingMinutes: articleReadingMinutes({ body: a.body }),
      views: counts[a.slug],
    }));
    const seen = new Set(cms.map((c) => c.id));
    const seed: AllArticleItem[] = staticArticles
      .filter((a) => !seen.has(a.id))
      .map((a) => ({
        id: a.id,
        href: `/articles/${a.id}`,
        headline: a.title,
        title: pageSeo?.find(r=>r.path===`/articles/${a.id}`&&r.lang===lang)?.short_title?.trim() || a.title,
        excerpt: a.excerpt,
        image: a.image,
        category: a.category,
        date: a.date,
        publishedAt: a.publishedAt,
        readingMinutes: articleReadingMinutes({ body: a.body }),
        views: counts[a.id] ?? a.views,
      }));
    return [...cms, ...seed].sort((a, b) => {
      const diff = (b.views ?? 0) - (a.views ?? 0);
      if (diff !== 0) return diff;
      return +new Date(b.publishedAt) - +new Date(a.publishedAt);
    });
  }, [cmsArticles, counts, pageSeo, lang]);

  return { all, loading };
};
