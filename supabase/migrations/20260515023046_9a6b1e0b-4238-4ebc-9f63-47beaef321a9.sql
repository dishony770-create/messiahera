
CREATE SEQUENCE IF NOT EXISTS public.community_certificate_seq START 1;

CREATE TABLE public.community_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  father_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  country TEXT,
  city TEXT,
  phone TEXT,
  signature_data_url TEXT NOT NULL,
  certificate_number TEXT NOT NULL UNIQUE DEFAULT ('BN-' || lpad(nextval('public.community_certificate_seq')::text, 6, '0')),
  accepted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.community_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can join community"
ON public.community_members FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(btrim(full_name)) BETWEEN 2 AND 150
  AND length(btrim(father_name)) BETWEEN 2 AND 150
  AND length(btrim(email)) BETWEEN 3 AND 255
  AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND length(signature_data_url) BETWEEN 100 AND 500000
);

CREATE POLICY "Admins can view community members"
ON public.community_members FOR SELECT TO authenticated
USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update community members"
ON public.community_members FOR UPDATE TO authenticated
USING (has_role(auth.uid(), 'admin'))
WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete community members"
ON public.community_members FOR DELETE TO authenticated
USING (has_role(auth.uid(), 'admin'));

CREATE TRIGGER community_members_set_updated_at
BEFORE UPDATE ON public.community_members
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.get_community_members_count()
RETURNS BIGINT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT count(*)::bigint FROM public.community_members;
$$;

GRANT EXECUTE ON FUNCTION public.get_community_members_count() TO anon, authenticated;
