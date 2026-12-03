ALTER TABLE public.qa_items ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
UPDATE public.qa_items SET updated_at = created_at;
CREATE OR REPLACE FUNCTION public.qa_items_touch_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.question IS DISTINCT FROM OLD.question OR NEW.answer IS DISTINCT FROM OLD.answer OR NEW.published IS DISTINCT FROM OLD.published THEN
    NEW.updated_at := now();
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS qa_items_touch_updated_at ON public.qa_items;
CREATE TRIGGER qa_items_touch_updated_at BEFORE UPDATE ON public.qa_items FOR EACH ROW EXECUTE FUNCTION public.qa_items_touch_updated_at();