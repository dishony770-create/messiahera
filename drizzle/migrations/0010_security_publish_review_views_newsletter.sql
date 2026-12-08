CREATE OR REPLACE FUNCTION public.enforce_article_publish_review()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'super_admin'::app_role) THEN RETURN NEW; END IF;
  IF NEW.status = 'published'
     AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'published')
     AND NEW.author_id = auth.uid() THEN
    RAISE EXCEPTION 'Your own article must be published by another editor. Save it for review instead.';
  END IF;
  IF TG_OP = 'UPDATE' AND NEW.author_id IS DISTINCT FROM OLD.author_id THEN
    NEW.author_id := OLD.author_id;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_enforce_article_publish_review ON public.cms_articles;
CREATE TRIGGER trg_enforce_article_publish_review BEFORE INSERT OR UPDATE ON public.cms_articles
FOR EACH ROW EXECUTE FUNCTION public.enforce_article_publish_review();

CREATE OR REPLACE FUNCTION public.set_article_views(_article_id text, _views bigint)
 RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.has_permission(auth.uid(), 'views') THEN RAISE EXCEPTION 'Not authorized'; END IF;
  IF _article_id IS NULL OR length(_article_id) = 0 OR length(_article_id) > 200 THEN RAISE EXCEPTION 'Invalid article_id'; END IF;
  IF _views < 0 THEN RAISE EXCEPTION 'Views must be non-negative'; END IF;
  IF NOT public.has_role(auth.uid(), 'super_admin'::app_role) AND EXISTS (
    SELECT 1 FROM public.cms_articles WHERE author_id = auth.uid() AND (id::text = _article_id OR slug = _article_id)
  ) THEN RAISE EXCEPTION 'You cannot change view counts for your own articles'; END IF;
  INSERT INTO public.article_views (article_id, views) VALUES (_article_id, _views)
  ON CONFLICT (article_id) DO UPDATE SET views = _views, updated_at = now();
  RETURN _views;
END;
$function$;

DROP POLICY IF EXISTS "Anyone can subscribe to newsletter" ON public.newsletter_subscribers;
REVOKE INSERT ON public.newsletter_subscribers FROM anon;