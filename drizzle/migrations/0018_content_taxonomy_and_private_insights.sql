ALTER TABLE public.cms_articles ADD COLUMN analytics_topic text, ADD COLUMN analytics_format text, ADD COLUMN analytics_tone text, ADD COLUMN word_count integer NOT NULL DEFAULT 0, ADD COLUMN length_band text NOT NULL DEFAULT 'short';
ALTER TABLE public.qa_items ADD COLUMN analytics_topic text, ADD COLUMN analytics_format text, ADD COLUMN analytics_tone text, ADD COLUMN word_count integer NOT NULL DEFAULT 0, ADD COLUMN length_band text NOT NULL DEFAULT 'short';
CREATE FUNCTION public.insights_word_count(_text text) RETURNS integer LANGUAGE sql IMMUTABLE SET search_path=public AS $$ SELECT CASE WHEN btrim(coalesce(_text,''))='' THEN 0 ELSE cardinality(regexp_split_to_array(btrim(regexp_replace(regexp_replace(coalesce(_text,''),'!\[[^]]*\]\([^)]*\)','','g'),'<[^>]*>|[#*_`~]','','g')),'\s+')) END $$;
CREATE FUNCTION public.insights_length_band(_words integer) RETURNS text LANGUAGE sql IMMUTABLE SET search_path=public AS $$ SELECT CASE WHEN _words<600 THEN 'short' WHEN _words<1600 THEN 'medium' ELSE 'long' END $$;
CREATE FUNCTION public.insights_content_validate() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
 IF NEW.analytics_topic IS NOT NULL AND NEW.analytics_topic NOT IN ('moshiach','laws','rebbe','science','purpose','prayer','770','other') THEN RAISE EXCEPTION 'Invalid insight topic'; END IF;
 IF NEW.analytics_format IS NOT NULL AND NEW.analytics_format NOT IN ('story','essay','qa','video') THEN RAISE EXCEPTION 'Invalid insight format'; END IF;
 IF NEW.analytics_tone IS NOT NULL AND NEW.analytics_tone NOT IN ('practical','inspirational','scholarly') THEN RAISE EXCEPTION 'Invalid insight tone'; END IF;
 NEW.word_count=public.insights_word_count(CASE WHEN TG_TABLE_NAME='cms_articles' THEN to_jsonb(NEW)->>'body' ELSE to_jsonb(NEW)->>'answer' END);
 NEW.length_band=public.insights_length_band(NEW.word_count); RETURN NEW; END $$;
CREATE TRIGGER insights_article_metadata BEFORE INSERT OR UPDATE ON public.cms_articles FOR EACH ROW EXECUTE FUNCTION public.insights_content_validate();
CREATE TRIGGER insights_qa_metadata BEFORE INSERT OR UPDATE ON public.qa_items FOR EACH ROW EXECUTE FUNCTION public.insights_content_validate();
UPDATE public.cms_articles SET analytics_topic=CASE WHEN category='770' OR topic_slug='770' THEN '770' WHEN category='7 Noahide Laws' OR topic_slug='seven-laws' THEN 'laws' WHEN category='Redemption & Messiah' OR topic_slug='moshiach' THEN 'moshiach' ELSE NULL END, analytics_format=CASE WHEN content_type='story' THEN 'story' ELSE 'essay' END;
UPDATE public.qa_items SET analytics_format='qa';
CREATE TABLE public.insights_content_catalog(path text PRIMARY KEY,title text NOT NULL,topic text,format text,tone text,word_count integer NOT NULL DEFAULT 0,length_band text NOT NULL DEFAULT 'short');
GRANT SELECT,UPDATE ON public.insights_content_catalog TO authenticated; GRANT ALL ON public.insights_content_catalog TO service_role;
ALTER TABLE public.insights_content_catalog ENABLE ROW LEVEL SECURITY;
CREATE POLICY insights_catalog_read ON public.insights_content_catalog FOR SELECT TO authenticated USING ((select public.has_permission((select auth.uid()),'analytics')));
CREATE POLICY insights_catalog_edit ON public.insights_content_catalog FOR UPDATE TO authenticated USING ((select public.has_permission((select auth.uid()),'analytics'))) WITH CHECK ((select public.has_permission((select auth.uid()),'analytics')));
ALTER TABLE public.insights_content_catalog ADD CONSTRAINT insights_catalog_topic CHECK(topic IS NULL OR topic IN ('moshiach','laws','rebbe','science','purpose','prayer','770','other')), ADD CONSTRAINT insights_catalog_format CHECK(format IS NULL OR format IN ('story','essay','qa','video')), ADD CONSTRAINT insights_catalog_tone CHECK(tone IS NULL OR tone IN ('practical','inspirational','scholarly'));
INSERT INTO public.insights_content_catalog(path,title,topic,format,tone,word_count,length_band) VALUES
('/articles/temple-in-exile','Temple in Exile','770','essay',NULL,1196,'medium'),
('/articles/does-science-contradict-the-torah','Does Science Contradict the Torah?','science','essay',NULL,319,'short'),
('/articles/science-and-moshiach','Science and the Coming of Messiah','moshiach','essay',NULL,581,'short'),
('/articles/source-of-happiness','The Source of Happiness','laws','essay',NULL,662,'medium'),
('/articles/belief-one-name-one','The L-rd Shall Be One, and His Name One',NULL,'essay',NULL,535,'short'),
('/articles/our-evolving-universe','Our Evolving Universe','moshiach','essay',NULL,1487,'medium'),
('/articles/where-is-happiness-found','Where Is Happiness Found?','purpose','essay',NULL,761,'medium'),
('/seven-laws/belief-in-god','Belief in G-d','laws','essay','practical',265,'short'),
('/seven-laws/respect-god','Respect G-d and Praise Him','laws','essay','practical',169,'short'),
('/seven-laws/respect-life','Respect Human Life','laws','essay','practical',146,'short'),
('/seven-laws/respect-property','Respect for Others Rights and Property','laws','essay','practical',142,'short'),
('/seven-laws/respect-family','Respect Family','laws','essay','practical',185,'short'),
('/seven-laws/respect-creatures','Respect All Creatures','laws','essay','practical',235,'short'),
('/seven-laws/judicial-system','Creation of a Judicial System','laws','essay','practical',122,'short');
CREATE TABLE public.insights_settings(id integer PRIMARY KEY DEFAULT 1 CHECK(id=1),weights jsonb NOT NULL DEFAULT '{"reads":25,"finish":25,"time":15,"signups":20,"questions":15}'::jsonb,updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT,UPDATE ON public.insights_settings TO authenticated; GRANT ALL ON public.insights_settings TO service_role;
ALTER TABLE public.insights_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY insights_settings_read ON public.insights_settings FOR SELECT TO authenticated USING ((select public.has_permission((select auth.uid()),'analytics')));
CREATE POLICY insights_settings_edit ON public.insights_settings FOR UPDATE TO authenticated USING ((select public.has_permission((select auth.uid()),'analytics'))) WITH CHECK ((select public.has_permission((select auth.uid()),'analytics')));
INSERT INTO public.insights_settings(id) VALUES(1);
CREATE FUNCTION public.insights_weights_validate() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ DECLARE k text; n numeric; total numeric=0; BEGIN
 IF jsonb_typeof(NEW.weights)<>'object' OR (SELECT count(*) FROM jsonb_object_keys(NEW.weights))<>5 THEN RAISE EXCEPTION 'Invalid weights'; END IF;
 FOREACH k IN ARRAY ARRAY['reads','finish','time','signups','questions'] LOOP
 IF jsonb_typeof(NEW.weights->k) IS DISTINCT FROM 'number' THEN RAISE EXCEPTION 'Invalid weight'; END IF; n=(NEW.weights->>k)::numeric; IF n<0 OR n>100 OR n<>trunc(n) THEN RAISE EXCEPTION 'Invalid weight'; END IF; total=total+n; END LOOP;
 IF total=0 THEN RAISE EXCEPTION 'At least one weight must be positive'; END IF; NEW.updated_at=now(); RETURN NEW; END $$;
CREATE TRIGGER insights_weights BEFORE UPDATE ON public.insights_settings FOR EACH ROW EXECUTE FUNCTION public.insights_weights_validate();
CREATE TABLE public.analytics_conversions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),conversion_key text UNIQUE NOT NULL,page_view_id uuid NOT NULL,session_id uuid NOT NULL,path text NOT NULL,kind text NOT NULL CHECK(kind IN ('newsletter','community')),created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.analytics_conversions TO service_role; REVOKE ALL ON public.analytics_conversions FROM anon,authenticated; ALTER TABLE public.analytics_conversions ENABLE ROW LEVEL SECURITY;
CREATE INDEX analytics_conversions_date_path ON public.analytics_conversions(created_at,path);
CREATE TABLE public.insights_questions_daily(date date NOT NULL,topic text NOT NULL,questions bigint NOT NULL DEFAULT 0,PRIMARY KEY(date,topic));
GRANT SELECT ON public.insights_questions_daily TO authenticated; GRANT ALL ON public.insights_questions_daily TO service_role; ALTER TABLE public.insights_questions_daily ENABLE ROW LEVEL SECURITY;
CREATE POLICY insights_questions_read ON public.insights_questions_daily FOR SELECT TO authenticated USING ((select public.has_permission((select auth.uid()),'analytics')));
ALTER TABLE public.daily_stats ADD COLUMN length_band text NOT NULL DEFAULT 'unknown';
CREATE FUNCTION public.insights_path_metadata(_path text) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$ DECLARE result jsonb; BEGIN
 SELECT jsonb_build_object('topic',coalesce(analytics_topic,'other'),'format',coalesce(analytics_format,'unknown'),'length',length_band) INTO result FROM cms_articles WHERE status='published' AND '/articles/'||slug=_path;
 IF FOUND THEN RETURN result; END IF;
 SELECT jsonb_build_object('topic',coalesce(analytics_topic,'other'),'format',coalesce(analytics_format,'qa'),'length',length_band) INTO result FROM qa_items WHERE published AND '/qa/'||slug=_path;
 IF FOUND THEN RETURN result; END IF;
 SELECT jsonb_build_object('topic',coalesce(topic,'other'),'format',coalesce(format,'unknown'),'length',length_band) INTO result FROM insights_content_catalog WHERE path=_path;
 IF FOUND THEN RETURN result; END IF;
 RETURN jsonb_build_object('topic',CASE WHEN _path IN ('/seven-laws','/seven-laws/expanded','/community/join') THEN 'laws' WHEN _path='/the-rebbe' THEN 'rebbe' WHEN _path='/moshiach' THEN 'moshiach' WHEN _path='/770' THEN '770' WHEN _path='/igrot-kodesh' THEN 'prayer' ELSE 'other' END,'format','unknown','length','unknown'); END $$;
REVOKE ALL ON FUNCTION public.insights_path_metadata(text) FROM public,anon,authenticated; GRANT EXECUTE ON FUNCTION public.insights_path_metadata(text) TO service_role;
CREATE OR REPLACE FUNCTION public.refresh_analytics_daily() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 WITH base AS (SELECT *, (created_at AT TIME ZONE 'UTC')::date AS day FROM analytics_events WHERE created_at >= (((now() AT TIME ZONE 'UTC')::date-180)::timestamp AT TIME ZONE 'UTC')),
 totals AS (SELECT day,path,count(*) FILTER(WHERE type='view') AS views,count(distinct session_id) FILTER(WHERE type='view') AS sessions,coalesce(sum((meta->>'seconds')::int) FILTER(WHERE type='engaged_time'),0) AS seconds,count(*) FILTER(WHERE type='read_50') AS half,count(*) FILTER(WHERE type='read_90') AS finished FROM base GROUP BY day,path),
 devices AS (SELECT day,path,jsonb_object_agg(device,n) AS items FROM (SELECT day,path,device,count(*) AS n FROM base WHERE type='view' GROUP BY day,path,device)d GROUP BY day,path),
 languages AS (SELECT day,path,jsonb_object_agg(lang,n) AS items FROM (SELECT day,path,lang,count(*) AS n FROM base WHERE type='view' GROUP BY day,path,lang)d GROUP BY day,path),
 referrers AS (SELECT day,path,jsonb_object_agg(referrer,n) AS items FROM (SELECT day,path,coalesce(referrer,'Direct') AS referrer,count(*) AS n FROM base WHERE type='view' GROUP BY day,path,coalesce(referrer,'Direct'))d GROUP BY day,path),
 hours AS (SELECT day,path,jsonb_object_agg(hour,n) AS items FROM (SELECT day,path,extract(hour FROM created_at AT TIME ZONE 'UTC')::text AS hour,count(*) AS n FROM base WHERE type='view' GROUP BY day,path,extract(hour FROM created_at AT TIME ZONE 'UTC'))d GROUP BY day,path),
 conversions AS (SELECT (created_at AT TIME ZONE 'UTC')::date AS day,path,count(*) AS n FROM analytics_conversions WHERE created_at>=now()-interval '180 days' GROUP BY 1,2),
 paths AS (SELECT day,path FROM totals UNION SELECT day,path FROM conversions)
 INSERT INTO daily_stats(date,path,topic,format,length_band,unique_views,unique_sessions,engaged_seconds,read_50,completions,signups,questions,dimensions,updated_at)
 SELECT p.day,p.path,m.data->>'topic',m.data->>'format',m.data->>'length',coalesce(t.views,0),coalesce(t.sessions,0),coalesce(t.seconds,0),coalesce(t.half,0),coalesce(t.finished,0),coalesce(c.n,0),0,jsonb_build_object('devices',coalesce(d.items,'{}'::jsonb),'languages',coalesce(l.items,'{}'::jsonb),'referrers',coalesce(r.items,'{}'::jsonb),'hours',coalesce(h.items,'{}'::jsonb)),now() FROM paths p LEFT JOIN totals t USING(day,path) LEFT JOIN devices d USING(day,path) LEFT JOIN languages l USING(day,path) LEFT JOIN referrers r USING(day,path) LEFT JOIN hours h USING(day,path) LEFT JOIN conversions c USING(day,path) CROSS JOIN LATERAL (SELECT insights_path_metadata(p.path) AS data)m
 ON CONFLICT(date,path) DO UPDATE SET topic=EXCLUDED.topic,format=EXCLUDED.format,length_band=EXCLUDED.length_band,unique_views=EXCLUDED.unique_views,unique_sessions=EXCLUDED.unique_sessions,engaged_seconds=EXCLUDED.engaged_seconds,read_50=EXCLUDED.read_50,completions=EXCLUDED.completions,signups=EXCLUDED.signups,questions=0,dimensions=EXCLUDED.dimensions,updated_at=EXCLUDED.updated_at;
 UPDATE insights_questions_daily SET questions=0 WHERE date>=((now() AT TIME ZONE 'UTC')::date-180);
 INSERT INTO insights_questions_daily(date,topic,questions)
 SELECT (q.created_at AT TIME ZONE 'UTC')::date,coalesce(i.analytics_topic,CASE q.topic_id WHEN 'conversion' THEN 'laws' WHEN 'life' THEN 'purpose' ELSE q.topic_id END),count(*) FROM questions_log q LEFT JOIN qa_items i ON i.id=q.qa_item_id WHERE q.deleted_at IS NULL AND q.created_at>=now()-interval '180 days' GROUP BY 1,2
 ON CONFLICT(date,topic) DO UPDATE SET questions=EXCLUDED.questions;
 END $$;