import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useTranslation } from 'react-i18next';
export function usePagesSeo() {
  return useQuery({queryKey:['pages-seo'],queryFn:async()=>{const {data,error}=await supabase.from('pages_seo').select('*');if(error)throw error;return data;},staleTime:60000});
}
export function usePageSeo(path:string) {
  const {i18n}=useTranslation(); const {data}=usePagesSeo(); const lang=i18n.language.startsWith('he')?'he':i18n.language.startsWith('fr')?'fr':'en';
  return data?.find(r=>r.path===path && r.lang===lang);
}
