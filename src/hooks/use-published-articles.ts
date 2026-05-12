import { useEffect, useState } from "react";
import { fetchPublishedArticles, type CmsArticle } from "@/lib/cms-articles";

export const usePublishedArticles = () => {
  const [articles, setArticles] = useState<CmsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    fetchPublishedArticles()
      .then((rows) => {
        if (active) setArticles(rows);
      })
      .catch(() => {
        if (active) setArticles([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  return { articles, loading };
};
