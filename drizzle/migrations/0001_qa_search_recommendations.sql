CREATE TABLE public.qa_searches (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), question text NOT NULL CHECK(length(question) BETWEEN 5 AND 500), matched_id uuid REFERENCES public.qa_items(id), created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.qa_searches TO authenticated; GRANT ALL ON public.qa_searches TO service_role;
ALTER TABLE public.qa_searches ENABLE ROW LEVEL SECURITY;
CREATE POLICY qa_search_admin ON public.qa_searches FOR SELECT TO authenticated USING (public.has_permission(auth.uid(),'inbox'));
CREATE INDEX qa_search_date ON public.qa_searches(created_at DESC);
CREATE UNIQUE INDEX qa_question_unique ON public.qa_items(lower(question));