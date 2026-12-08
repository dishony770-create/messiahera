CREATE OR REPLACE FUNCTION public.validate_cms_article()
 RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.status NOT IN ('draft', 'pending', 'published') THEN RAISE EXCEPTION 'Invalid status: %', NEW.status; END IF;
  IF NEW.content_type NOT IN ('blog', 'article', 'story') THEN RAISE EXCEPTION 'Invalid content_type: %', NEW.content_type; END IF;
  IF NEW.slug IS NULL OR length(btrim(NEW.slug)) = 0 OR length(NEW.slug) > 200 THEN RAISE EXCEPTION 'Invalid slug'; END IF;
  IF (TG_OP = 'INSERT' OR NEW.slug IS DISTINCT FROM OLD.slug) AND NEW.slug !~ '^[A-Za-z0-9]+(-[A-Za-z0-9]+)*$' THEN
    RAISE EXCEPTION 'Slug may contain only letters, numbers and dashes';
  END IF;
  IF NEW.title IS NULL OR length(btrim(NEW.title)) = 0 OR length(NEW.title) > 300 THEN RAISE EXCEPTION 'Invalid title'; END IF;
  IF length(NEW.excerpt) > 1000 THEN RAISE EXCEPTION 'Excerpt too long'; END IF;
  IF length(NEW.body) > 200000 THEN RAISE EXCEPTION 'Body too long'; END IF;
  IF NEW.status = 'published' AND NEW.published_at IS NULL THEN NEW.published_at := now(); END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$function$;