-- CMS articles table
CREATE TABLE public.cms_articles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Rebbe''s Teachings',
  topic_slug TEXT,
  image_url TEXT,
  display_date TEXT,
  status TEXT NOT NULL DEFAULT 'draft',
  author_id UUID,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Validate status via trigger (so we can change values without altering CHECK)
CREATE OR REPLACE FUNCTION public.validate_cms_article()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.status NOT IN ('draft', 'pending', 'published') THEN
    RAISE EXCEPTION 'Invalid status: %', NEW.status;
  END IF;
  IF NEW.slug IS NULL OR length(btrim(NEW.slug)) = 0 OR length(NEW.slug) > 200 THEN
    RAISE EXCEPTION 'Invalid slug';
  END IF;
  IF NEW.title IS NULL OR length(btrim(NEW.title)) = 0 OR length(NEW.title) > 300 THEN
    RAISE EXCEPTION 'Invalid title';
  END IF;
  IF length(NEW.excerpt) > 1000 THEN
    RAISE EXCEPTION 'Excerpt too long';
  END IF;
  IF length(NEW.body) > 200000 THEN
    RAISE EXCEPTION 'Body too long';
  END IF;
  IF NEW.status = 'published' AND NEW.published_at IS NULL THEN
    NEW.published_at := now();
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_validate_cms_article
BEFORE INSERT OR UPDATE ON public.cms_articles
FOR EACH ROW EXECUTE FUNCTION public.validate_cms_article();

CREATE INDEX idx_cms_articles_status ON public.cms_articles(status);
CREATE INDEX idx_cms_articles_topic_slug ON public.cms_articles(topic_slug);
CREATE INDEX idx_cms_articles_published_at ON public.cms_articles(published_at DESC);

ALTER TABLE public.cms_articles ENABLE ROW LEVEL SECURITY;

-- Public can read only published articles
CREATE POLICY "Published articles are public"
ON public.cms_articles
FOR SELECT
TO anon, authenticated
USING (status = 'published');

-- Admins full access
CREATE POLICY "Admins can view all articles"
ON public.cms_articles
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert articles"
ON public.cms_articles
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update articles"
ON public.cms_articles
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete articles"
ON public.cms_articles
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Storage bucket for article images
INSERT INTO storage.buckets (id, name, public)
VALUES ('article-images', 'article-images', true)
ON CONFLICT (id) DO NOTHING;

-- Public can read images
CREATE POLICY "Article images are publicly readable"
ON storage.objects
FOR SELECT
USING (bucket_id = 'article-images');

-- Admins can upload/update/delete images
CREATE POLICY "Admins can upload article images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'article-images' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update article images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'article-images' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete article images"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'article-images' AND public.has_role(auth.uid(), 'admin'));