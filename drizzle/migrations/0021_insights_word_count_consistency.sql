CREATE OR REPLACE FUNCTION public.insights_word_count(_text text) RETURNS integer LANGUAGE sql IMMUTABLE SET search_path=public AS $$ WITH plain AS (SELECT btrim(regexp_replace(regexp_replace(coalesce(_text,''),'!\[[^]]*\]\([^)]*\)','','g'),'<[^>]*>|[#*_`~]','','g')) AS text) SELECT CASE WHEN text='' THEN 0 ELSE cardinality(regexp_split_to_array(text,'\s+')) END FROM plain $$;
UPDATE public.cms_articles SET word_count=public.insights_word_count(body);
UPDATE public.qa_items SET word_count=public.insights_word_count(answer);
SELECT public.refresh_analytics_daily();
SELECT public.refresh_analytics_daily();