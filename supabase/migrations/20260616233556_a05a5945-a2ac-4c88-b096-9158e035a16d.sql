
-- Drop any existing permissive policies on realtime.messages
DROP POLICY IF EXISTS "Only wa_ topics readable by authenticated" ON realtime.messages;
DROP POLICY IF EXISTS "Authenticated users can read wa_ channels" ON realtime.messages;
DROP POLICY IF EXISTS "Authenticated can read wa channels" ON realtime.messages;
DROP POLICY IF EXISTS "Realtime authenticated read" ON realtime.messages;
DROP POLICY IF EXISTS "Admins only on wa channels" ON realtime.messages;
DROP POLICY IF EXISTS "wa_ topics writable by authenticated" ON realtime.messages;
DROP POLICY IF EXISTS "Authenticated can write wa channels" ON realtime.messages;
DROP POLICY IF EXISTS "Realtime authenticated insert" ON realtime.messages;
DROP POLICY IF EXISTS "Block anon realtime" ON realtime.messages;

ALTER TABLE realtime.messages ENABLE ROW LEVEL SECURITY;

-- Only users with the whatsapp permission may read wa_* topics
CREATE POLICY "WA perm read wa_ topics"
ON realtime.messages FOR SELECT TO authenticated
USING (
  realtime.topic() LIKE 'wa_%'
  AND public.has_permission(auth.uid(), 'whatsapp')
);

-- Only users with the whatsapp permission may broadcast to wa_* topics
CREATE POLICY "WA perm write wa_ topics"
ON realtime.messages FOR INSERT TO authenticated
WITH CHECK (
  realtime.topic() LIKE 'wa_%'
  AND public.has_permission(auth.uid(), 'whatsapp')
);

-- Explicitly block anonymous role from any realtime.messages access
CREATE POLICY "Block anon select"
ON realtime.messages FOR SELECT TO anon
USING (false);

CREATE POLICY "Block anon insert"
ON realtime.messages FOR INSERT TO anon
WITH CHECK (false);
