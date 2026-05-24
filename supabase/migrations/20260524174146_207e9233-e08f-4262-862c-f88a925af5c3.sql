
-- Promote current admin to super_admin
INSERT INTO public.user_roles (user_id, role)
SELECT user_id, 'super_admin'::app_role FROM public.user_roles
WHERE role = 'admin' AND user_id = '61da1de6-9903-47cd-bb0b-0f1f584eeab2'
ON CONFLICT DO NOTHING;

-- Permission keys enum-like via CHECK
CREATE TABLE IF NOT EXISTS public.admin_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  permission_key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, permission_key),
  CHECK (permission_key IN (
    'articles','newsletter','community','contacts','inbox',
    'whatsapp','donations','site_content','analytics','views','manage_users'
  ))
);

ALTER TABLE public.admin_permissions ENABLE ROW LEVEL SECURITY;

-- has_permission: true if super_admin or row exists
CREATE OR REPLACE FUNCTION public.has_permission(_user_id uuid, _key text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    public.has_role(_user_id, 'super_admin'::app_role)
    OR EXISTS (
      SELECT 1 FROM public.admin_permissions
      WHERE user_id = _user_id AND permission_key = _key
    );
$$;

-- Policies for admin_permissions
CREATE POLICY "Super admins manage permissions"
  ON public.admin_permissions FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'super_admin'::app_role));

CREATE POLICY "Users see own permissions"
  ON public.admin_permissions FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- admin_invites
CREATE TABLE IF NOT EXISTS public.admin_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  permissions text[] NOT NULL DEFAULT '{}',
  invited_by uuid,
  accepted_at timestamptz,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '14 days'),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_invites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Super admins manage invites"
  ON public.admin_invites FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'super_admin'::app_role));

-- Trigger to auto-grant permissions when invited user signs up
CREATE OR REPLACE FUNCTION public.handle_admin_invite_signup()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  inv RECORD;
  perm text;
BEGIN
  SELECT * INTO inv FROM public.admin_invites
  WHERE lower(email) = lower(NEW.email)
    AND accepted_at IS NULL
    AND expires_at > now()
  ORDER BY created_at DESC LIMIT 1;

  IF FOUND THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'admin'::app_role)
    ON CONFLICT DO NOTHING;

    FOREACH perm IN ARRAY inv.permissions LOOP
      INSERT INTO public.admin_permissions (user_id, permission_key)
      VALUES (NEW.id, perm)
      ON CONFLICT DO NOTHING;
    END LOOP;

    UPDATE public.admin_invites SET accepted_at = now() WHERE id = inv.id;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created_admin_invite ON auth.users;
CREATE TRIGGER on_auth_user_created_admin_invite
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_admin_invite_signup();

-- ============ UPDATE RLS on existing tables ============
-- cms_articles
DROP POLICY IF EXISTS "Admins can view all articles" ON public.cms_articles;
DROP POLICY IF EXISTS "Admins can insert articles" ON public.cms_articles;
DROP POLICY IF EXISTS "Admins can update articles" ON public.cms_articles;
DROP POLICY IF EXISTS "Admins can delete articles" ON public.cms_articles;
CREATE POLICY "Admins with articles perm can view all" ON public.cms_articles FOR SELECT TO authenticated USING (public.has_permission(auth.uid(), 'articles'));
CREATE POLICY "Admins with articles perm can insert" ON public.cms_articles FOR INSERT TO authenticated WITH CHECK (public.has_permission(auth.uid(), 'articles'));
CREATE POLICY "Admins with articles perm can update" ON public.cms_articles FOR UPDATE TO authenticated USING (public.has_permission(auth.uid(), 'articles')) WITH CHECK (public.has_permission(auth.uid(), 'articles'));
CREATE POLICY "Admins with articles perm can delete" ON public.cms_articles FOR DELETE TO authenticated USING (public.has_permission(auth.uid(), 'articles'));

-- article_views
DROP POLICY IF EXISTS "Admins can insert view counts" ON public.article_views;
DROP POLICY IF EXISTS "Admins can update view counts" ON public.article_views;
DROP POLICY IF EXISTS "Admins can delete view counts" ON public.article_views;
CREATE POLICY "Views perm can insert counts" ON public.article_views FOR INSERT TO authenticated WITH CHECK (public.has_permission(auth.uid(), 'views'));
CREATE POLICY "Views perm can update counts" ON public.article_views FOR UPDATE TO authenticated USING (public.has_permission(auth.uid(), 'views')) WITH CHECK (public.has_permission(auth.uid(), 'views'));
CREATE POLICY "Views perm can delete counts" ON public.article_views FOR DELETE TO authenticated USING (public.has_permission(auth.uid(), 'views'));

-- community_members
DROP POLICY IF EXISTS "Admins can view community members" ON public.community_members;
DROP POLICY IF EXISTS "Admins can update community members" ON public.community_members;
DROP POLICY IF EXISTS "Admins can delete community members" ON public.community_members;
CREATE POLICY "Community perm can view" ON public.community_members FOR SELECT TO authenticated USING (public.has_permission(auth.uid(), 'community'));
CREATE POLICY "Community perm can update" ON public.community_members FOR UPDATE TO authenticated USING (public.has_permission(auth.uid(), 'community')) WITH CHECK (public.has_permission(auth.uid(), 'community'));
CREATE POLICY "Community perm can delete" ON public.community_members FOR DELETE TO authenticated USING (public.has_permission(auth.uid(), 'community'));

-- contact_submissions
DROP POLICY IF EXISTS "Admins can view contact submissions" ON public.contact_submissions;
DROP POLICY IF EXISTS "Admins can delete contact submissions" ON public.contact_submissions;
CREATE POLICY "Contacts perm can view" ON public.contact_submissions FOR SELECT TO authenticated USING (public.has_permission(auth.uid(), 'contacts'));
CREATE POLICY "Contacts perm can delete" ON public.contact_submissions FOR DELETE TO authenticated USING (public.has_permission(auth.uid(), 'contacts'));

-- donations
DROP POLICY IF EXISTS "Admins can view donations" ON public.donations;
CREATE POLICY "Donations perm can view" ON public.donations FOR SELECT TO authenticated USING (public.has_permission(auth.uid(), 'donations'));

-- newsletter_campaigns
DROP POLICY IF EXISTS "Admins can view campaigns" ON public.newsletter_campaigns;
DROP POLICY IF EXISTS "Admins can insert campaigns" ON public.newsletter_campaigns;
DROP POLICY IF EXISTS "Admins can update campaigns" ON public.newsletter_campaigns;
DROP POLICY IF EXISTS "Admins can delete campaigns" ON public.newsletter_campaigns;
CREATE POLICY "Newsletter perm view campaigns" ON public.newsletter_campaigns FOR SELECT TO authenticated USING (public.has_permission(auth.uid(), 'newsletter'));
CREATE POLICY "Newsletter perm insert campaigns" ON public.newsletter_campaigns FOR INSERT TO authenticated WITH CHECK (public.has_permission(auth.uid(), 'newsletter'));
CREATE POLICY "Newsletter perm update campaigns" ON public.newsletter_campaigns FOR UPDATE TO authenticated USING (public.has_permission(auth.uid(), 'newsletter')) WITH CHECK (public.has_permission(auth.uid(), 'newsletter'));
CREATE POLICY "Newsletter perm delete campaigns" ON public.newsletter_campaigns FOR DELETE TO authenticated USING (public.has_permission(auth.uid(), 'newsletter'));

-- newsletter_subscribers
DROP POLICY IF EXISTS "Admins can view subscribers" ON public.newsletter_subscribers;
DROP POLICY IF EXISTS "Admins can update subscribers" ON public.newsletter_subscribers;
DROP POLICY IF EXISTS "Admins can delete subscribers" ON public.newsletter_subscribers;
CREATE POLICY "Newsletter perm view subs" ON public.newsletter_subscribers FOR SELECT TO authenticated USING (public.has_permission(auth.uid(), 'newsletter'));
CREATE POLICY "Newsletter perm update subs" ON public.newsletter_subscribers FOR UPDATE TO authenticated USING (public.has_permission(auth.uid(), 'newsletter')) WITH CHECK (public.has_permission(auth.uid(), 'newsletter'));
CREATE POLICY "Newsletter perm delete subs" ON public.newsletter_subscribers FOR DELETE TO authenticated USING (public.has_permission(auth.uid(), 'newsletter'));

-- share_events
DROP POLICY IF EXISTS "admins can view share events" ON public.share_events;
CREATE POLICY "Analytics perm view share events" ON public.share_events FOR SELECT TO authenticated USING (public.has_permission(auth.uid(), 'analytics'));

-- site_settings
DROP POLICY IF EXISTS "Admins can insert site settings" ON public.site_settings;
DROP POLICY IF EXISTS "Admins can update site settings" ON public.site_settings;
DROP POLICY IF EXISTS "Admins can delete site settings" ON public.site_settings;
CREATE POLICY "Site content perm insert" ON public.site_settings FOR INSERT TO authenticated WITH CHECK (public.has_permission(auth.uid(), 'site_content'));
CREATE POLICY "Site content perm update" ON public.site_settings FOR UPDATE TO authenticated USING (public.has_permission(auth.uid(), 'site_content')) WITH CHECK (public.has_permission(auth.uid(), 'site_content'));
CREATE POLICY "Site content perm delete" ON public.site_settings FOR DELETE TO authenticated USING (public.has_permission(auth.uid(), 'site_content'));

-- wa_conversations + wa_messages
DROP POLICY IF EXISTS "Admins manage conversations" ON public.wa_conversations;
CREATE POLICY "WhatsApp perm manage convos" ON public.wa_conversations FOR ALL TO authenticated USING (public.has_permission(auth.uid(), 'whatsapp')) WITH CHECK (public.has_permission(auth.uid(), 'whatsapp'));

DROP POLICY IF EXISTS "Admins manage messages" ON public.wa_messages;
CREATE POLICY "WhatsApp perm manage msgs" ON public.wa_messages FOR ALL TO authenticated USING (public.has_permission(auth.uid(), 'whatsapp')) WITH CHECK (public.has_permission(auth.uid(), 'whatsapp'));

-- user_roles: super_admin can manage, regular admin can view roles
DROP POLICY IF EXISTS "Admins can manage roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can view all roles" ON public.user_roles;
CREATE POLICY "Super admins manage roles" ON public.user_roles FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'super_admin'::app_role)) WITH CHECK (public.has_role(auth.uid(), 'super_admin'::app_role));
CREATE POLICY "Manage_users perm can view roles" ON public.user_roles FOR SELECT TO authenticated USING (public.has_permission(auth.uid(), 'manage_users'));

-- set_article_views function: allow super_admin or views perm
CREATE OR REPLACE FUNCTION public.set_article_views(_article_id text, _views bigint)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_permission(auth.uid(), 'views') THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  IF _article_id IS NULL OR length(_article_id) = 0 OR length(_article_id) > 200 THEN
    RAISE EXCEPTION 'Invalid article_id';
  END IF;
  IF _views < 0 THEN
    RAISE EXCEPTION 'Views must be non-negative';
  END IF;
  INSERT INTO public.article_views (article_id, views)
  VALUES (_article_id, _views)
  ON CONFLICT (article_id)
  DO UPDATE SET views = _views, updated_at = now();
  RETURN _views;
END;
$$;
