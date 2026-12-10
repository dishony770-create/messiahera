CREATE OR REPLACE FUNCTION public.refresh_analytics_daily() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 WITH base AS (SELECT *, (created_at AT TIME ZONE 'UTC')::date AS day FROM analytics_events WHERE created_at >= (((now() AT TIME ZONE 'UTC')::date-2)::timestamp AT TIME ZONE 'UTC')),
 totals AS (SELECT day,path,count(*) FILTER(WHERE type='view') AS views,count(distinct session_id) FILTER(WHERE type='view') AS sessions,coalesce(sum((meta->>'seconds')::int) FILTER(WHERE type='engaged_time'),0) AS seconds,count(*) FILTER(WHERE type='read_50') AS half,count(*) FILTER(WHERE type='read_90') AS finished FROM base GROUP BY day,path),
 devices AS (SELECT day,path,jsonb_object_agg(device,n) AS items FROM (SELECT day,path,device,count(*) AS n FROM base WHERE type='view' GROUP BY day,path,device)d GROUP BY day,path),
 languages AS (SELECT day,path,jsonb_object_agg(lang,n) AS items FROM (SELECT day,path,lang,count(*) AS n FROM base WHERE type='view' GROUP BY day,path,lang)d GROUP BY day,path),
 referrers AS (SELECT day,path,jsonb_object_agg(referrer,n) AS items FROM (SELECT day,path,coalesce(referrer,'Direct') AS referrer,count(*) AS n FROM base WHERE type='view' GROUP BY day,path,coalesce(referrer,'Direct'))d GROUP BY day,path)
 INSERT INTO daily_stats(date,path,unique_views,unique_sessions,engaged_seconds,read_50,completions,dimensions,updated_at)
 SELECT t.day,t.path,t.views,t.sessions,t.seconds,t.half,t.finished,jsonb_build_object('devices',coalesce(d.items,'{}'::jsonb),'languages',coalesce(l.items,'{}'::jsonb),'referrers',coalesce(r.items,'{}'::jsonb)),now() FROM totals t LEFT JOIN devices d USING(day,path) LEFT JOIN languages l USING(day,path) LEFT JOIN referrers r USING(day,path)
 ON CONFLICT(date,path) DO UPDATE SET unique_views=EXCLUDED.unique_views,unique_sessions=EXCLUDED.unique_sessions,engaged_seconds=EXCLUDED.engaged_seconds,read_50=EXCLUDED.read_50,completions=EXCLUDED.completions,dimensions=EXCLUDED.dimensions,updated_at=EXCLUDED.updated_at;
END $$;
REVOKE ALL ON FUNCTION public.refresh_analytics_daily() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.refresh_analytics_daily() TO service_role;