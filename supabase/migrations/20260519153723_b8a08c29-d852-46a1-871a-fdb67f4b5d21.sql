ALTER TABLE public.cms_articles
  ADD COLUMN IF NOT EXISTS editor_name text,
  ADD COLUMN IF NOT EXISTS additional_images text[] NOT NULL DEFAULT '{}'::text[];