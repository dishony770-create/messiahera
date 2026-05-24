
-- Audit log table
CREATE TABLE IF NOT EXISTS public.admin_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid,
  actor_email text,
  action text NOT NULL,                    -- 'create' | 'update' | 'delete'
  entity_type text NOT NULL,               -- 'cms_article' | 'newsletter_campaign'
  entity_id text,
  entity_label text,                       -- short human label (title/subject)
  changes jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_audit_log_created_at ON public.admin_audit_log (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_audit_log_entity ON public.admin_audit_log (entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_admin_audit_log_actor ON public.admin_audit_log (actor_id);

ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;

-- Read: super admins or anyone with the manage_users permission
CREATE POLICY "Manage_users perm can view audit log"
ON public.admin_audit_log
FOR SELECT
TO authenticated
USING (public.has_permission(auth.uid(), 'manage_users'));

-- No direct insert / update / delete from clients (triggers run as definer)

-- Helper: compute JSON diff of changed fields between OLD and NEW
CREATE OR REPLACE FUNCTION public._jsonb_diff(_old jsonb, _new jsonb)
RETURNS jsonb
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT COALESCE(jsonb_object_agg(key, jsonb_build_object('old', _old -> key, 'new', _new -> key)), '{}'::jsonb)
  FROM (
    SELECT key FROM jsonb_object_keys(_new) AS key
    WHERE _old -> key IS DISTINCT FROM _new -> key
      AND key NOT IN ('updated_at')
  ) k;
$$;

-- Generic trigger fn for audited tables
CREATE OR REPLACE FUNCTION public.log_admin_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _action text;
  _entity_id text;
  _label text;
  _changes jsonb;
  _email text;
  _entity_type text := TG_ARGV[0];
BEGIN
  IF (TG_OP = 'INSERT') THEN
    _action := 'create';
    _entity_id := COALESCE(NEW.id::text, NULL);
    _changes := to_jsonb(NEW);
  ELSIF (TG_OP = 'UPDATE') THEN
    _action := 'update';
    _entity_id := COALESCE(NEW.id::text, OLD.id::text);
    _changes := public._jsonb_diff(to_jsonb(OLD), to_jsonb(NEW));
    -- Skip noise updates with no real field changes
    IF _changes = '{}'::jsonb THEN
      RETURN NEW;
    END IF;
  ELSIF (TG_OP = 'DELETE') THEN
    _action := 'delete';
    _entity_id := COALESCE(OLD.id::text, NULL);
    _changes := to_jsonb(OLD);
  END IF;

  IF _entity_type = 'cms_article' THEN
    _label := COALESCE((CASE WHEN TG_OP = 'DELETE' THEN OLD.title ELSE NEW.title END), '(untitled)');
  ELSIF _entity_type = 'newsletter_campaign' THEN
    _label := COALESCE((CASE WHEN TG_OP = 'DELETE' THEN OLD.subject ELSE NEW.subject END), '(no subject)');
  END IF;

  SELECT email INTO _email FROM auth.users WHERE id = auth.uid();

  INSERT INTO public.admin_audit_log (actor_id, actor_email, action, entity_type, entity_id, entity_label, changes)
  VALUES (auth.uid(), _email, _action, _entity_type, _entity_id, _label, _changes);

  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_audit_cms_articles ON public.cms_articles;
CREATE TRIGGER trg_audit_cms_articles
AFTER INSERT OR UPDATE OR DELETE ON public.cms_articles
FOR EACH ROW EXECUTE FUNCTION public.log_admin_change('cms_article');

DROP TRIGGER IF EXISTS trg_audit_newsletter_campaigns ON public.newsletter_campaigns;
CREATE TRIGGER trg_audit_newsletter_campaigns
AFTER INSERT OR UPDATE OR DELETE ON public.newsletter_campaigns
FOR EACH ROW EXECUTE FUNCTION public.log_admin_change('newsletter_campaign');
