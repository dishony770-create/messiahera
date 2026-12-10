REVOKE ALL ON public.analytics_events,public.analytics_quality_daily,public.analytics_config,public.daily_stats FROM anon,authenticated;
GRANT SELECT ON public.analytics_events,public.analytics_quality_daily,public.analytics_config,public.daily_stats TO authenticated;
GRANT ALL ON public.analytics_events,public.analytics_quality_daily,public.analytics_config,public.daily_stats TO service_role;