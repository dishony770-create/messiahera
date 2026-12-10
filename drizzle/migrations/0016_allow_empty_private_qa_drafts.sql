ALTER TABLE public.qa_items ADD CONSTRAINT qa_items_answer_publication_check CHECK(length(answer)<=30000 AND (NOT published OR length(btrim(answer))>=1)) NOT VALID;
ALTER TABLE public.qa_items VALIDATE CONSTRAINT qa_items_answer_publication_check;
ALTER TABLE public.qa_items DROP CONSTRAINT qa_items_answer_check;