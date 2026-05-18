CREATE TABLE public.article_likes (
  article_id text PRIMARY KEY,
  likes bigint NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.article_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Article likes are public"
  ON public.article_likes FOR SELECT
  USING (true);

CREATE OR REPLACE FUNCTION public.increment_article_like(_article_id text)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE new_likes bigint;
BEGIN
  IF _article_id IS NULL OR length(_article_id) = 0 OR length(_article_id) > 200 THEN
    RAISE EXCEPTION 'Invalid article_id';
  END IF;
  INSERT INTO public.article_likes (article_id, likes)
  VALUES (_article_id, 1)
  ON CONFLICT (article_id)
  DO UPDATE SET likes = public.article_likes.likes + 1, updated_at = now()
  RETURNING likes INTO new_likes;
  RETURN new_likes;
END;
$$;

CREATE OR REPLACE FUNCTION public.decrement_article_like(_article_id text)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE new_likes bigint;
BEGIN
  IF _article_id IS NULL OR length(_article_id) = 0 OR length(_article_id) > 200 THEN
    RAISE EXCEPTION 'Invalid article_id';
  END IF;
  UPDATE public.article_likes
  SET likes = GREATEST(likes - 1, 0), updated_at = now()
  WHERE article_id = _article_id
  RETURNING likes INTO new_likes;
  RETURN COALESCE(new_likes, 0);
END;
$$;