CREATE TABLE public.analytics_config (id integer PRIMARY KEY DEFAULT 1, counting_since timestamptz NOT NULL DEFAULT now(), public_counts_enabled boolean NOT NULL DEFAULT false);
INSERT INTO public.analytics_config(id) VALUES(1);
GRANT SELECT ON public.analytics_config TO authenticated;
GRANT ALL ON public.analytics_config TO service_role;
ALTER TABLE public.analytics_config ENABLE ROW LEVEL SECURITY;
CREATE POLICY analytics_config_read ON public.analytics_config FOR SELECT TO authenticated USING ((select public.has_permission((select auth.uid()), 'analytics')));
CREATE TABLE public.analytics_events (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), page_view_id uuid NOT NULL, type text NOT NULL CHECK(type IN ('view','read_50','read_90','engaged_time')), path text NOT NULL, session_id uuid NOT NULL, referrer text, device text NOT NULL DEFAULT 'unknown', country text, lang text NOT NULL DEFAULT 'unknown', created_at timestamptz NOT NULL DEFAULT now(), meta jsonb NOT NULL DEFAULT '{}'::jsonb, UNIQUE(page_view_id,type));
GRANT SELECT ON public.analytics_events TO authenticated;
GRANT ALL ON public.analytics_events TO service_role;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY analytics_events_read ON public.analytics_events FOR SELECT TO authenticated USING ((select public.has_permission((select auth.uid()), 'analytics')));
CREATE INDEX analytics_events_session_path_time ON public.analytics_events(session_id,path,created_at DESC) WHERE type='view';
CREATE INDEX analytics_events_created_path ON public.analytics_events(created_at,path);
CREATE TABLE public.analytics_quality_daily (date date PRIMARY KEY, bots_filtered bigint NOT NULL DEFAULT 0, previews_excluded bigint NOT NULL DEFAULT 0, admins_excluded bigint NOT NULL DEFAULT 0, duplicates_removed bigint NOT NULL DEFAULT 0, early_rejected bigint NOT NULL DEFAULT 0);
GRANT SELECT ON public.analytics_quality_daily TO authenticated;
GRANT ALL ON public.analytics_quality_daily TO service_role;
ALTER TABLE public.analytics_quality_daily ENABLE ROW LEVEL SECURITY;
CREATE POLICY analytics_quality_read ON public.analytics_quality_daily FOR SELECT TO authenticated USING ((select public.has_permission((select auth.uid()), 'analytics')));
CREATE TABLE public.daily_stats (date date NOT NULL, path text NOT NULL, topic text NOT NULL DEFAULT 'unclassified', format text NOT NULL DEFAULT 'unclassified', unique_views bigint NOT NULL DEFAULT 0, unique_sessions bigint NOT NULL DEFAULT 0, engaged_seconds bigint NOT NULL DEFAULT 0, read_50 bigint NOT NULL DEFAULT 0, completions bigint NOT NULL DEFAULT 0, signups bigint NOT NULL DEFAULT 0, questions bigint NOT NULL DEFAULT 0, dimensions jsonb NOT NULL DEFAULT '{}'::jsonb, updated_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(date,path));
GRANT SELECT ON public.daily_stats TO authenticated;
GRANT ALL ON public.daily_stats TO service_role;
ALTER TABLE public.daily_stats ENABLE ROW LEVEL SECURITY;
CREATE POLICY daily_stats_read ON public.daily_stats FOR SELECT TO authenticated USING ((select public.has_permission((select auth.uid()), 'analytics')));
CREATE INDEX daily_stats_path_date ON public.daily_stats(path,date DESC);
CREATE OR REPLACE FUNCTION public.record_analytics_quality(_reason text) RETURNS void LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF _reason NOT IN ('bot','preview','admin','duplicate','early') THEN RAISE EXCEPTION 'Invalid reason'; END IF;
 INSERT INTO analytics_quality_daily(date,bots_filtered,previews_excluded,admins_excluded,duplicates_removed,early_rejected)
 VALUES((now() AT TIME ZONE 'UTC')::date,(_reason='bot')::int,(_reason='preview')::int,(_reason='admin')::int,(_reason='duplicate')::int,(_reason='early')::int)
 ON CONFLICT(date) DO UPDATE SET bots_filtered=analytics_quality_daily.bots_filtered+EXCLUDED.bots_filtered,previews_excluded=analytics_quality_daily.previews_excluded+EXCLUDED.previews_excluded,admins_excluded=analytics_quality_daily.admins_excluded+EXCLUDED.admins_excluded,duplicates_removed=analytics_quality_daily.duplicates_removed+EXCLUDED.duplicates_removed,early_rejected=analytics_quality_daily.early_rejected+EXCLUDED.early_rejected;
END $$;
REVOKE ALL ON FUNCTION public.record_analytics_quality(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.record_analytics_quality(text) TO service_role;
CREATE OR REPLACE FUNCTION public.record_qualified_event(_page_view_id uuid,_session_id uuid,_path text,_type text,_seconds integer,_referrer text,_device text,_lang text) RETURNS boolean LANGUAGE plpgsql SET search_path=public AS $$
DECLARE accepted_view public.analytics_events;
BEGIN
 IF _type NOT IN ('view','read_50','read_90','engaged_time') OR length(_path)>500 OR _path !~ '^/[^?#]*$' OR _seconds<0 OR _seconds>1800 OR _device NOT IN ('mobile','tablet','desktop','unknown') OR length(_lang)>20 OR length(coalesce(_referrer,''))>200 THEN RAISE EXCEPTION 'Invalid analytics event'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(_session_id::text||_path,0));
 IF _type='view' THEN
  IF EXISTS(SELECT 1 FROM analytics_events WHERE page_view_id=_page_view_id AND type='view') THEN RETURN true; END IF;
  IF EXISTS(SELECT 1 FROM analytics_events WHERE session_id=_session_id AND path=_path AND type='view' AND created_at>now()-interval '30 minutes') THEN
   PERFORM record_analytics_quality('duplicate'); RETURN false;
  END IF;
  INSERT INTO analytics_events(page_view_id,session_id,path,type,referrer,device,lang) VALUES(_page_view_id,_session_id,_path,_type,_referrer,_device,_lang);
 ELSE
  SELECT * INTO accepted_view FROM analytics_events WHERE page_view_id=_page_view_id AND session_id=_session_id AND path=_path AND type='view';
  IF NOT FOUND THEN RETURN false; END IF;
  INSERT INTO analytics_events(page_view_id,session_id,path,type,referrer,device,lang,meta,created_at) VALUES(_page_view_id,_session_id,_path,_type,accepted_view.referrer,accepted_view.device,accepted_view.lang,CASE WHEN _type='engaged_time' THEN jsonb_build_object('seconds',_seconds) ELSE '{}'::jsonb END,accepted_view.created_at)
  ON CONFLICT(page_view_id,type) DO UPDATE SET meta=CASE WHEN _type='engaged_time' THEN jsonb_build_object('seconds',greatest(coalesce((analytics_events.meta->>'seconds')::int,0),_seconds)) ELSE analytics_events.meta END;
 END IF;
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.record_qualified_event(uuid,uuid,text,text,integer,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.record_qualified_event(uuid,uuid,text,text,integer,text,text,text) TO service_role;
CREATE OR REPLACE FUNCTION public.refresh_analytics_daily() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 INSERT INTO daily_stats(date,path,unique_views,unique_sessions,engaged_seconds,read_50,completions,dimensions,updated_at)
 SELECT (e.created_at AT TIME ZONE 'UTC')::date,e.path,count(*) FILTER(WHERE e.type='view'),count(distinct e.session_id) FILTER(WHERE e.type='view'),coalesce(sum((e.meta->>'seconds')::int) FILTER(WHERE e.type='engaged_time'),0),count(*) FILTER(WHERE e.type='read_50'),count(*) FILTER(WHERE e.type='read_90'),jsonb_build_object('devices',coalesce((SELECT jsonb_object_agg(d.device,d.n) FROM (SELECT device,count(*) n FROM analytics_events v WHERE v.type='view' AND v.path=e.path AND (v.created_at AT TIME ZONE 'UTC')::date=(e.created_at AT TIME ZONE 'UTC')::date GROUP BY device)d),'{}'::jsonb),'languages',coalesce((SELECT jsonb_object_agg(d.lang,d.n) FROM (SELECT lang,count(*) n FROM analytics_events v WHERE v.type='view' AND v.path=e.path AND (v.created_at AT TIME ZONE 'UTC')::date=(e.created_at AT TIME ZONE 'UTC')::date GROUP BY lang)d),'{}'::jsonb),'referrers',coalesce((SELECT jsonb_object_agg(d.referrer,d.n) FROM (SELECT coalesce(referrer,'Direct') referrer,count(*) n FROM analytics_events v WHERE v.type='view' AND v.path=e.path AND (v.created_at AT TIME ZONE 'UTC')::date=(e.created_at AT TIME ZONE 'UTC')::date GROUP BY coalesce(referrer,'Direct'))d),'{}'::jsonb)),now()
 FROM analytics_events e WHERE e.created_at >= ((now() AT TIME ZONE 'UTC')::date-2)::timestamp AT TIME ZONE 'UTC'
 GROUP BY (e.created_at AT TIME ZONE 'UTC')::date,e.path
 ON CONFLICT(date,path) DO UPDATE SET unique_views=EXCLUDED.unique_views,unique_sessions=EXCLUDED.unique_sessions,engaged_seconds=EXCLUDED.engaged_seconds,read_50=EXCLUDED.read_50,completions=EXCLUDED.completions,dimensions=EXCLUDED.dimensions,updated_at=EXCLUDED.updated_at;
END $$;
REVOKE ALL ON FUNCTION public.refresh_analytics_daily() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.refresh_analytics_daily() TO service_role;
REVOKE EXECUTE ON FUNCTION public.increment_article_view(text) FROM anon,authenticated;
REVOKE INSERT ON public.page_views FROM anon,authenticated;
COMMENT ON TABLE public.page_views IS 'DEPRECATED: legacy page loads; qualified analytics_events replace this collector.';
COMMENT ON TABLE public.article_views IS 'Legacy article counts retained for historical reporting and ranking only; no public browser increments.';
COMMENT ON TABLE public.daily_stats IS 'Qualified views per session/path/rolling 30 minutes; unique_sessions are visits, not identified people. UTC nightly aggregates; topic/format/signups/questions reserved for subsequent approved stages.';