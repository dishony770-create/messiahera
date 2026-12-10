import { supabase } from '@/integrations/supabase/client';

const PUBLIC_HOSTS = new Set(['messiahera.com', 'www.messiahera.com', 'messiahera.lovable.app']);
const SESSION_KEY = '_qualified_analytics_session';
let memorySession: string | undefined;
let lastQualifiedTicket: {ticket:string;at:number}|undefined;
/** Last qualified reading page in this tab, valid for at most 30 minutes. */
export function qualifiedSignupAttribution(){return lastQualifiedTicket&&Date.now()-lastQualifiedTicket.at<1800000?{ticket:lastQualifiedTicket.ticket}:undefined;}
export function analyticsSessionId() {
  try {
    const stored=sessionStorage.getItem(SESSION_KEY);
    if(stored && /^[0-9a-f-]{36}$/i.test(stored)) return stored;
    const id=crypto.randomUUID(); sessionStorage.setItem(SESSION_KEY,id); return id;
  } catch { return memorySession ??= crypto.randomUUID(); }
}
export function canTrackPage(host: string,path: string,webdriver: boolean) {
  return PUBLIC_HOSTS.has(host.toLowerCase()) && !webdriver && !/^\/(admin(?:\/|$)|auth(?:\/|$)|reset-password(?:\/|$))/.test(path);
}

/** Custom owner-requested qualified metrics, separate from built-in Lovable visits. */
export function trackPageView(path: string, lang='unknown') {
  if(!canTrackPage(location.hostname,path,navigator.webdriver)) return () => {};
  let stopped=false, ticket='', accepted=false, starting=false, counted=false;
  let visibleMs=0, visibleSince:number|null=null, timer:ReturnType<typeof setTimeout>|undefined;
  const depths=new Set<'read_50'|'read_90'>();
  const pageId=crypto.randomUUID();
  const seconds=()=>Math.min(1800,Math.floor((visibleMs+(visibleSince===null?0:performance.now()-visibleSince))/1000));
  const body=(type:string)=>({action:'event',path,js:true,webdriver:false,ticket,type,seconds:seconds()});
  const send=async(type:string)=>{
    if(!ticket) return false;
    try { const {data,error}=await supabase.functions.invoke('collect-analytics',{body:body(type)}); return error ? null : data?.accepted===true; } catch { return null; }
  };
  const depth=()=>{
    if(!accepted || stopped || document.visibilityState!=='visible') return;
    // Scroll-depth signals only for actually scrollable documents, and after a scroll.
    const height=document.documentElement.scrollHeight-window.innerHeight;
    if(height<=0 || window.scrollY<=0) return;
    const ratio=window.scrollY/height;
    for(const [type,threshold] of [['read_50',.5],['read_90',.9]] as const) {
      if(ratio>=threshold && !depths.has(type)) { depths.add(type); void send(type).then(ok=>{if(!ok) depths.delete(type);}); }
    }
  };
  const qualify=async()=>{
    if(stopped || counted || starting || document.visibilityState!=='visible') return;
    if(seconds()<5) {schedule();return;}
    starting=true;
    const result=await send('view'); starting=false;
    if(result===null) {if(!stopped) timer=setTimeout(()=>void qualify(),1000);return;}
    accepted=result; counted=true;
    if(accepted) {lastQualifiedTicket={ticket,at:Date.now()};depth(); if(stopped || document.visibilityState!=='visible') void flush();}
  };
  const schedule=()=>{clearTimeout(timer);if(!stopped && !counted && visibleSince!==null) timer=setTimeout(()=>void qualify(),Math.max(20,5000-visibleMs-(performance.now()-visibleSince)));};
  const pause=()=>{if(visibleSince!==null) {visibleMs+=performance.now()-visibleSince;visibleSince=null;}clearTimeout(timer);};
  const flush=async()=>{
    if(!accepted || !ticket || seconds()<5) return;
    const {data}=await supabase.auth.getSession();
    // keepalive survives navigation; the token is only sent to this app's Cloud endpoint.
    await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/collect-analytics`,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json',apikey:import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,Authorization:`Bearer ${data.session?.access_token ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`},body:JSON.stringify(body('engaged_time'))}).catch(()=>{});
  };
  const visibility=()=>{
    if(document.visibilityState==='visible') {visibleSince=performance.now();schedule();}
    else {pause();void flush();}
  };
  const hide=()=>{pause();void flush();};
  void (async()=>{
    let referrer:string|null=null;
    try {const u=new URL(document.referrer);if(u.hostname!==location.hostname) referrer=u.hostname;}catch{/* no referrer */}
    try {
      const {data,error}=await supabase.functions.invoke('collect-analytics',{body:{action:'begin',path,js:true,webdriver:false,session_id:analyticsSessionId(),page_view_id:pageId,lang:['en','he','fr'].includes(lang)?lang:'unknown',referrer}});
      if(stopped || error || !data?.accepted || !data.ticket) return;
      ticket=data.ticket;
      document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',hide);window.addEventListener('scroll',depth,{passive:true});
      visibility();
    } catch { /* Analytics must never block the page. */ }
  })();
  return ()=>{stopped=true;pause();void flush();document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',hide);window.removeEventListener('scroll',depth);};
}
