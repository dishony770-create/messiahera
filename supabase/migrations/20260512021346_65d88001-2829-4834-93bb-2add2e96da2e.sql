
-- 1) Tighten contact_submissions INSERT policy: replace WITH CHECK (true) with field-length validation
DROP POLICY IF EXISTS "Anyone can submit contact messages" ON public.contact_submissions;

CREATE POLICY "Anyone can submit contact messages"
ON public.contact_submissions
FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(btrim(name)) BETWEEN 1 AND 100
  AND length(btrim(email)) BETWEEN 3 AND 255
  AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND length(btrim(subject)) BETWEEN 1 AND 200
  AND length(btrim(message)) BETWEEN 1 AND 5000
);

-- 2) Lock down SECURITY DEFINER functions: revoke broad EXECUTE, grant only what's needed
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon, authenticated;
-- has_role is invoked from RLS policies (runs as definer regardless of caller grants); no GRANT needed.

REVOKE ALL ON FUNCTION public.set_article_views(text, bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_article_views(text, bigint) TO authenticated;
-- Function still enforces admin check internally.

REVOKE ALL ON FUNCTION public.increment_article_view(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_article_view(text) TO anon, authenticated;
-- Public view counter needs to remain callable from the site.
