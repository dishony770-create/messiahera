import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { articles, type Article } from "@/data/articles";

/** Fetch persisted view counts for all articles, keyed by article id. */
export const useArticleViewCounts = () => {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from("article_views")
        .select("article_id, views");
      if (cancelled) return;
      if (!error && data) {
        const map: Record<string, number> = {};
        for (const row of data) map[row.article_id] = Number(row.views);
        setCounts(map);
      }
      setLoaded(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { counts, loaded };
};

/** Increment the view counter for an article exactly once per mount (per tab). */
export const useTrackArticleView = (articleId: string | undefined) => {
  useEffect(() => {
    if (!articleId) return;
    // De-dupe within a session to avoid double-counting Strict Mode remounts.
    const key = `viewed:${articleId}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    supabase.rpc("increment_article_view", { _article_id: articleId }).then(({ error }) => {
      if (error) {
        // Roll back the dedupe flag so a future visit can retry.
        sessionStorage.removeItem(key);
        console.warn("Failed to record article view", error);
      }
    });
  }, [articleId]);
};

/**
 * Sort articles: posts from the last 7 days first (newest first),
 * then the rest by total views (live counts merged with seed values).
 */
export const sortArticlesForFeature = (
  list: Article[],
  liveCounts: Record<string, number>,
  now: Date = new Date(),
): Article[] => {
  const weekAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  const viewsOf = (a: Article) => Math.max(liveCounts[a.id] ?? 0, a.views ?? 0);
  const fresh = list
    .filter((a) => new Date(a.publishedAt).getTime() >= weekAgo)
    .sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));
  const rest = list
    .filter((a) => new Date(a.publishedAt).getTime() < weekAgo)
    .sort((a, b) => viewsOf(b) - viewsOf(a));
  return [...fresh, ...rest];
};

export const useFeaturedArticles = (limit = 3) => {
  const { counts, loaded } = useArticleViewCounts();
  const sorted = sortArticlesForFeature(articles, counts).slice(0, limit);
  return { featured: sorted, loaded };
};
