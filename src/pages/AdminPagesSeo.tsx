import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { articles } from '@/data/articles';
import { MAIN_SEO_PAGES, metadataFields, titleWarnings, type TitleMetadata } from '@/lib/seo-titles';
import { TitleEditor } from '@/components/admin/TitleEditor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { qaCall } from '@/lib/qa';
type Row = TitleMetadata & {key:string;path:string;title:string;intro:string;image?:string;kind:'page'|'article'|'qa';id?:string;editable:boolean};
export default function AdminPagesSeo() {
  const {can}=useAuth();const client=useQueryClient();const [params,setParams]=useSearchParams();const lang=params.get('lang')||'en';const attention=params.get('attention')==='1';const term=params.get('search')||'';
  const [edit,setEdit]=useState<Row|null>(null);const [notice,setNotice]=useState('');
  const allowed=can('site_content')||can('articles')||can('inbox');
  const query=useQuery({queryKey:['seo-management',lang,can('articles'),can('inbox'),can('site_content')],enabled:allowed,queryFn:async()=>{
    const [p,a,q]=await Promise.all([supabase.from('pages_seo').select('*').eq('lang',lang),can('articles')?supabase.from('cms_articles').select('*').order('title'):Promise.resolve({data:[],error:null}),can('inbox')?supabase.from('qa_items').select('*').order('question'):Promise.resolve({data:[],error:null})]);
    if(p.error||a.error||q.error)throw p.error||a.error||q.error;
    const overrides=p.data||[];const cms=a.data||[];const cmsPaths=new Set(cms.map(x=>`/articles/${x.slug}`));
    const pages:Row[]=[...MAIN_SEO_PAGES.map(([path,title])=>({path,title,intro:'',image:undefined})),...articles.filter(a=>!cmsPaths.has(`/articles/${a.id}`)).map(a=>({path:`/articles/${a.id}`,title:a.title,intro:a.excerpt,image:a.image}))].map(r=>({...r,...overrides.find(o=>o.path===r.path),key:r.path,kind:'page',editable:can('site_content')}));
    return [...pages,...cms.map(a=>({...a,key:a.id,path:`/articles/${a.slug}`,intro:a.excerpt||a.body,image:a.image_url||undefined,kind:'article' as const,editable:can('articles')})),...(q.data||[]).map(a=>({...a,key:a.id,path:`/qa/${a.slug}`,title:a.question,intro:a.answer,kind:'qa' as const,editable:can('inbox')}))] as Row[];
  }});
  const save=useMutation({mutationFn:async(row:Row)=>{
    const fields=metadataFields(row);
    if(row.kind==='qa'){await qaCall({action:'metadata',id:row.id,...fields});return;}
    const result=row.kind==='article'?await supabase.from('cms_articles').update(fields).eq('id',row.id!).select('id').single():await supabase.from('pages_seo').upsert({path:row.path,lang,...fields},{onConflict:'path,lang'});
    if(result.error)throw result.error;
  },onSuccess:async()=>{await Promise.all([client.invalidateQueries({queryKey:['seo-management']}),client.invalidateQueries({queryKey:['pages-seo']}),client.invalidateQueries({queryKey:['published-articles']})]);setEdit(null);setNotice('Saved. Publish to refresh the HTML read by search engines and sharing services.');},onError:e=>setNotice(e.message)});
  const change=(key:string,value:string)=>setParams(p=>{const next=new URLSearchParams(p);next.set(key,value);return next;});
  if(!allowed)return <p className="p-6">Pages SEO requires site content, articles or inbox permission.</p>;
  if(query.isPending)return <p className="p-6">Loading page metadata…</p>;
  if(query.isError)return <div className="p-6" role="alert">Could not load page metadata. <Button onClick={()=>query.refetch()}>Retry</Button></div>;
  const rows=(query.data||[]).filter(r=>`${r.title} ${r.path}`.toLowerCase().includes(term.toLowerCase())&&(!attention||titleWarnings(r.title,r.intro,r).length>0));
  return <div lang="en" dir="ltr" className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6"><header><h1 className="font-serif text-3xl">Pages SEO</h1><p className="mt-2 text-muted-foreground">Manage Google titles independently of page headlines. Existing copy and URLs stay unchanged.</p><p className="mt-1 text-sm text-muted-foreground">Main pages and built-in articles support English, Hebrew and French overrides. CMS articles and Q&A use their original content language.</p></header>
    {notice&&<p role="status" className="rounded-xl bg-secondary p-3">{notice}</p>}
    <div className="flex flex-wrap gap-3"><Input aria-label="Search pages" className="w-full sm:w-64" value={term} onChange={e=>change('search',e.target.value)} placeholder="Search title or URL"/><select aria-label="Main page language" className="rounded-full border border-input bg-card px-4" value={lang} onChange={e=>{change('lang',e.target.value);setEdit(null);}}><option value="en">English</option><option value="he">Hebrew</option><option value="fr">French</option></select><Button variant={attention?'default':'outline'} onClick={()=>change('attention',attention?'0':'1')}>Needs attention</Button></div>
    {edit&&<section className="space-y-3" aria-label="Edit page metadata"><h2 className="text-xl">{edit.title}</h2><p className="break-all text-sm text-primary">{edit.path}</p><TitleEditor title={edit.title} intro={edit.intro} value={edit} onChange={v=>setEdit(r=>r?{...r,...v}:r)} path={edit.path} image={edit.image} referenceOnly={edit.kind==='page'&&!edit.path.startsWith('/articles/')}/><div className="flex gap-3"><Button disabled={save.isPending} onClick={()=>save.mutate(edit)}>Save metadata</Button><Button variant="outline" disabled={save.isPending} onClick={()=>setEdit(null)}>Cancel</Button>{edit.kind==='article'&&<Button asChild variant="outline"><Link to={`/admin/articles/${edit.id}/edit`}>Edit page headline</Link></Button>}{edit.kind==='qa'&&<Button asChild variant="outline"><Link to="/admin/qa?tab=library">Edit full question</Link></Button>}</div></section>}
    <div className="overflow-x-auto rounded-2xl border border-border"><table className="w-full text-start text-sm"><thead className="bg-secondary"><tr>{['Page / URL','Google title','Short title','Description','Review',''].map((h,i)=><th key={i} className="p-3 text-start">{h}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r.key} className="border-t border-border"><td className="max-w-64 p-3"><p className="line-clamp-2 font-medium">{r.title}</p><p className="break-all text-xs text-muted-foreground">{r.path}</p></td><td className="p-3">{r.seo_title?.length||0} characters{!r.seo_title&&' · fallback'}</td><td className="p-3">{r.kind==='page'&&!r.path.startsWith('/articles/')?'—':<>{r.short_title?.length||0}{!r.short_title&&' · fallback'}</>}</td><td className="p-3">{r.meta_description?.length||0}{!r.meta_description&&' · fallback'}</td><td className="p-3 text-muted-foreground">{titleWarnings(r.title,r.intro,r).length?'Needs attention':'Within guide'}</td><td className="p-3"><Button size="sm" variant="outline" disabled={!r.editable} aria-label={`Edit metadata: ${r.title}`} onClick={()=>{setEdit(r);setNotice('');}}>Edit</Button></td></tr>)}</tbody></table></div>
    {!rows.length&&<p>No matching pages.</p>}
  </div>;
}
