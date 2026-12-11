DROP POLICY IF EXISTS "Anyone can join community" ON public.community_members;
REVOKE INSERT ON public.community_members FROM anon, authenticated;
CREATE OR REPLACE FUNCTION public.enforce_article_publish_review()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'super_admin'::app_role) THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.author_id := auth.uid();
  ELSIF NEW.author_id IS DISTINCT FROM OLD.author_id THEN
    NEW.author_id := OLD.author_id;
  END IF;
  IF NEW.status = 'published'
     AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'published')
     AND (NEW.author_id = auth.uid() OR NEW.author_id IS NULL) THEN
    RAISE EXCEPTION 'Your own article must be published by another editor. Save it for review instead.';
  END IF;
  RETURN NEW;
END $function$;