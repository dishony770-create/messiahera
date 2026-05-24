-- 1) Restrict article like RPCs so only the intended roles can call them
REVOKE EXECUTE ON FUNCTION public.increment_article_like(text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.decrement_article_like(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_article_like(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.decrement_article_like(text) TO anon, authenticated;

-- 2) Align article-images storage policies with the 'articles' permission
DROP POLICY IF EXISTS "Admins can upload article images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update article images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete article images" ON storage.objects;

CREATE POLICY "Articles perm can upload article images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'article-images' AND public.has_permission(auth.uid(), 'articles'));

CREATE POLICY "Articles perm can update article images"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'article-images' AND public.has_permission(auth.uid(), 'articles'))
WITH CHECK (bucket_id = 'article-images' AND public.has_permission(auth.uid(), 'articles'));

CREATE POLICY "Articles perm can delete article images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'article-images' AND public.has_permission(auth.uid(), 'articles'));

-- 3) Tighten realtime.messages SELECT policy: only allow wa_* topics
DROP POLICY IF EXISTS "Authenticated users can read wa_ channels" ON realtime.messages;
DROP POLICY IF EXISTS "Authenticated can read wa channels" ON realtime.messages;
DROP POLICY IF EXISTS "Realtime authenticated read" ON realtime.messages;

CREATE POLICY "Only wa_ topics readable by authenticated"
ON realtime.messages FOR SELECT TO authenticated
USING (
  public.has_permission(auth.uid(), 'whatsapp')
  AND realtime.topic() LIKE 'wa_%'
);