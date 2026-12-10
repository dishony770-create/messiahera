REVOKE ALL ON public.insights_settings,public.insights_content_catalog,public.insights_questions_daily FROM public,anon;
REVOKE ALL ON public.insights_settings,public.insights_content_catalog,public.insights_questions_daily FROM authenticated;
GRANT SELECT,UPDATE ON public.insights_settings,public.insights_content_catalog TO authenticated;
GRANT SELECT ON public.insights_questions_daily TO authenticated;
GRANT ALL ON public.insights_settings,public.insights_content_catalog,public.insights_questions_daily TO service_role;