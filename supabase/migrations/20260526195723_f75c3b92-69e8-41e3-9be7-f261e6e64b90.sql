-- Articles whose topic_slug already points to a topic page → align category to that topic.
UPDATE public.cms_articles SET category = 'Redemption & Messiah' WHERE topic_slug = 'moshiach';
UPDATE public.cms_articles SET category = '770' WHERE topic_slug = '770';
UPDATE public.cms_articles SET category = '7 Noahide Laws' WHERE topic_slug = 'seven-laws';

-- Articles whose category is a topic → backfill topic_slug.
UPDATE public.cms_articles SET topic_slug = 'moshiach'
  WHERE category = 'Redemption & Messiah' AND (topic_slug IS NULL OR topic_slug = '');
UPDATE public.cms_articles SET topic_slug = 'seven-laws'
  WHERE category = '7 Noahide Laws' AND (topic_slug IS NULL OR topic_slug = '');
UPDATE public.cms_articles SET topic_slug = '770'
  WHERE category = '770' AND (topic_slug IS NULL OR topic_slug = '');

-- Any remaining legacy category → Library (no topic page).
UPDATE public.cms_articles
SET category = 'Library', topic_slug = NULL
WHERE category NOT IN ('Redemption & Messiah', '770', '7 Noahide Laws', 'Library');
