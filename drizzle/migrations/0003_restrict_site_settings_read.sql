DROP POLICY IF EXISTS "Site settings are public" ON public.site_settings;
CREATE POLICY "Admins can read site settings" ON public.site_settings FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role) OR public.has_role(auth.uid(), 'super_admin'::app_role));
REVOKE SELECT ON public.site_settings FROM anon;