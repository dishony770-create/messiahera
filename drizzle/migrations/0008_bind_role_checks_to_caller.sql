CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT (_user_id = auth.uid() OR coalesce(auth.role(), '') = 'service_role' OR current_user IN ('postgres','supabase_admin'))
    AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$function$;
CREATE OR REPLACE FUNCTION public.has_permission(_user_id uuid, _key text)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT (_user_id = auth.uid() OR coalesce(auth.role(), '') = 'service_role' OR current_user IN ('postgres','supabase_admin'))
    AND (public.has_role(_user_id, 'super_admin'::app_role)
      OR EXISTS (SELECT 1 FROM public.admin_permissions WHERE user_id = _user_id AND permission_key = _key));
$function$;