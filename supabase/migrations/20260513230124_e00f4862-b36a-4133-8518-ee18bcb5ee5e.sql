CREATE TABLE public.share_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  channel TEXT NOT NULL,
  url TEXT NOT NULL,
  title TEXT,
  referrer TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.share_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone can insert share events"
ON public.share_events FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "admins can view share events"
ON public.share_events FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE INDEX idx_share_events_created_at ON public.share_events(created_at DESC);
CREATE INDEX idx_share_events_channel ON public.share_events(channel);