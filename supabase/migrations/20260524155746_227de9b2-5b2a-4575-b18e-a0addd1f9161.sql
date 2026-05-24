CREATE TABLE public.newsletter_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject text NOT NULL,
  body_html text NOT NULL DEFAULT '',
  body_markdown text NOT NULL DEFAULT '',
  article_ids uuid[] NOT NULL DEFAULT '{}',
  kind text NOT NULL DEFAULT 'custom',
  status text NOT NULL DEFAULT 'draft',
  scheduled_at timestamptz,
  sent_at timestamptz,
  recipient_count integer NOT NULL DEFAULT 0,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT newsletter_campaigns_kind_check CHECK (kind IN ('custom','auto_weekly')),
  CONSTRAINT newsletter_campaigns_status_check CHECK (status IN ('draft','scheduled','sending','sent','canceled','failed'))
);

CREATE INDEX idx_newsletter_campaigns_status_scheduled ON public.newsletter_campaigns (status, scheduled_at);
CREATE INDEX idx_newsletter_campaigns_created_at ON public.newsletter_campaigns (created_at DESC);

ALTER TABLE public.newsletter_campaigns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view campaigns"
  ON public.newsletter_campaigns FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can insert campaigns"
  ON public.newsletter_campaigns FOR INSERT TO authenticated
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update campaigns"
  ON public.newsletter_campaigns FOR UPDATE TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete campaigns"
  ON public.newsletter_campaigns FOR DELETE TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER newsletter_campaigns_set_updated_at
  BEFORE UPDATE ON public.newsletter_campaigns
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();