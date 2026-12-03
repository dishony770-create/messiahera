ALTER TABLE public.qa_items ADD COLUMN IF NOT EXISTS slug text;

CREATE OR REPLACE FUNCTION public.qa_slugify(_text text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT coalesce(
    nullif(
      trim(both '-' from left(
        trim(both '-' from regexp_replace(regexp_replace(lower(coalesce(_text, '')), '[^a-z0-9\s-]', '', 'g'), '[\s-]+', '-', 'g')),
        80)),
      ''),
    'question')
$$;

CREATE OR REPLACE FUNCTION public.qa_items_set_slug()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  base text;
  candidate text;
  n int := 1;
BEGIN
  IF TG_OP = 'UPDATE' AND OLD.slug IS NOT NULL THEN
    NEW.slug := OLD.slug;
    RETURN NEW;
  END IF;
  IF NEW.slug IS NOT NULL AND NEW.slug <> '' THEN
    RETURN NEW;
  END IF;
  base := public.qa_slugify(NEW.question);
  candidate := base;
  WHILE EXISTS (SELECT 1 FROM public.qa_items WHERE slug = candidate AND id <> NEW.id) LOOP
    n := n + 1;
    candidate := base || '-' || n;
  END LOOP;
  NEW.slug := candidate;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS qa_items_set_slug ON public.qa_items;
CREATE TRIGGER qa_items_set_slug
BEFORE INSERT OR UPDATE ON public.qa_items
FOR EACH ROW EXECUTE FUNCTION public.qa_items_set_slug();

DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT id FROM public.qa_items WHERE slug IS NULL ORDER BY created_at LOOP
    UPDATE public.qa_items SET slug = NULL WHERE id = r.id;
  END LOOP;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS qa_items_slug_key ON public.qa_items (slug);