UPDATE public.cms_articles SET topic_slug = 'seven-laws'
  WHERE category = '7 Noahide Laws' AND topic_slug IS DISTINCT FROM 'seven-laws';

UPDATE public.cms_articles
SET category = 'Library', topic_slug = NULL
WHERE category NOT IN ('Redemption & Messiah', '770', '7 Noahide Laws', 'Library');
