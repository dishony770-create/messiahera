
CREATE TABLE IF NOT EXISTS public.page_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  path text NOT NULL,
  referrer_host text,
  session_id text NOT NULL,
  device text,            -- 'mobile' | 'tablet' | 'desktop'
  timezone text,          -- e.g. 'Asia/Jerusalem'
  language text,          -- e.g. 'en-US'
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_page_views_created_at ON public.page_views (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_page_views_session ON public.page_views (session_id, created_at);
CREATE INDEX IF NOT EXISTS idx_page_views_path ON public.page_views (path);

ALTER TABLE public.page_views ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can record a page view"
ON public.page_views
FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(btrim(path)) BETWEEN 1 AND 500
  AND (referrer_host IS NULL OR length(referrer_host) <= 200)
  AND length(session_id) BETWEEN 8 AND 64
  AND (device IS NULL OR device IN ('mobile','tablet','desktop'))
  AND (timezone IS NULL OR length(timezone) <= 80)
  AND (language IS NULL OR length(language) <= 20)
);

CREATE POLICY "Analytics perm can read page views"
ON public.page_views
FOR SELECT
TO authenticated
USING (public.has_permission(auth.uid(), 'analytics'));
