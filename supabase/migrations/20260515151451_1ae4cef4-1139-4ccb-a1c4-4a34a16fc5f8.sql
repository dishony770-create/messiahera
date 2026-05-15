
-- 1. community_members: add download_token for certificate PDF gating
ALTER TABLE public.community_members
  ADD COLUMN IF NOT EXISTS download_token text NOT NULL DEFAULT encode(gen_random_bytes(24), 'hex');

CREATE INDEX IF NOT EXISTS idx_community_members_download_token
  ON public.community_members(download_token);

-- 2. community_members: tighten INSERT policy to forbid client-provided ip/user_agent
DROP POLICY IF EXISTS "Anyone can join community" ON public.community_members;
CREATE POLICY "Anyone can join community"
ON public.community_members
FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(btrim(full_name)) BETWEEN 2 AND 150
  AND length(btrim(father_name)) BETWEEN 2 AND 150
  AND length(btrim(email)) BETWEEN 3 AND 255
  AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND length(signature_data_url) BETWEEN 100 AND 500000
  AND ip_address IS NULL
  AND user_agent IS NULL
);

-- 3. donations: explicit deny INSERT/UPDATE/DELETE for non-service-role
CREATE POLICY "Only service role can insert donations"
ON public.donations
FOR INSERT
TO authenticated, anon
WITH CHECK (false);

CREATE POLICY "Only service role can update donations"
ON public.donations
FOR UPDATE
TO authenticated, anon
USING (false)
WITH CHECK (false);

CREATE POLICY "Only service role can delete donations"
ON public.donations
FOR DELETE
TO authenticated, anon
USING (false);

-- 4. share_events: replace permissive (true) INSERT with validated check
DROP POLICY IF EXISTS "anyone can insert share events" ON public.share_events;
CREATE POLICY "anyone can insert share events"
ON public.share_events
FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(btrim(channel)) BETWEEN 1 AND 50
  AND length(btrim(url)) BETWEEN 1 AND 2000
  AND (title IS NULL OR length(title) <= 500)
  AND (referrer IS NULL OR length(referrer) <= 2000)
  AND (user_agent IS NULL OR length(user_agent) <= 500)
);

-- 5. Harden email queue helper functions: set search_path + revoke from anon/authenticated
ALTER FUNCTION public.enqueue_email(text, jsonb) SET search_path = public, pg_temp;
ALTER FUNCTION public.delete_email(text, bigint) SET search_path = public, pg_temp;
ALTER FUNCTION public.read_email_batch(text, integer, integer) SET search_path = public, pg_temp;
ALTER FUNCTION public.move_to_dlq(text, text, bigint, jsonb) SET search_path = public, pg_temp;

REVOKE EXECUTE ON FUNCTION public.enqueue_email(text, jsonb) FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.delete_email(text, bigint) FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.read_email_batch(text, integer, integer) FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.move_to_dlq(text, text, bigint, jsonb) FROM anon, authenticated;

-- Admin-only helpers: revoke public execution
REVOKE EXECUTE ON FUNCTION public.set_article_views(text, bigint) FROM anon;

-- 6. Realtime channel authorization for WhatsApp topics
ALTER TABLE realtime.messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins only on wa channels" ON realtime.messages;
CREATE POLICY "Admins only on wa channels"
ON realtime.messages
FOR SELECT
TO authenticated
USING (
  CASE
    WHEN realtime.topic() LIKE 'wa_%' THEN public.has_role(auth.uid(), 'admin')
    ELSE true
  END
);

DROP POLICY IF EXISTS "Block wa channel writes for non-admins" ON realtime.messages;
CREATE POLICY "Block wa channel writes for non-admins"
ON realtime.messages
FOR INSERT
TO authenticated
WITH CHECK (
  CASE
    WHEN realtime.topic() LIKE 'wa_%' THEN public.has_role(auth.uid(), 'admin')
    ELSE true
  END
);
