
-- Table storing per-article view counters
CREATE TABLE public.article_views (
  article_id TEXT PRIMARY KEY,
  views BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.article_views ENABLE ROW LEVEL SECURITY;

-- Anyone (including anonymous visitors) can read view counts
CREATE POLICY "Article view counts are public"
  ON public.article_views
  FOR SELECT
  USING (true);

-- Atomic increment via SECURITY DEFINER RPC (no direct writes from clients)
CREATE OR REPLACE FUNCTION public.increment_article_view(_article_id TEXT)
RETURNS BIGINT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_views BIGINT;
BEGIN
  IF _article_id IS NULL OR length(_article_id) = 0 OR length(_article_id) > 200 THEN
    RAISE EXCEPTION 'Invalid article_id';
  END IF;

  INSERT INTO public.article_views (article_id, views)
  VALUES (_article_id, 1)
  ON CONFLICT (article_id)
  DO UPDATE SET views = public.article_views.views + 1, updated_at = now()
  RETURNING views INTO new_views;

  RETURN new_views;
END;
$$;

GRANT EXECUTE ON FUNCTION public.increment_article_view(TEXT) TO anon, authenticated;
