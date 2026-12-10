declare const Deno: {env:{get:(name:string)=>string|undefined}};
const PUBLIC_HOSTS=new Set(['messiahera.com','www.messiahera.com','messiahera.lovable.app']);
/** Accept only a server-signed, same-origin reading ticket. No identity is included. */
export async function verifySignupTicket(secret:string,ticket:unknown,origin:string,ua:string,now=Date.now()){
 try {
  if(typeof ticket!=='string'||ticket.length>3000)return null;
  const host=new URL(origin);if(host.protocol!=='https:'||!PUBLIC_HOSTS.has(host.hostname))return null;
  const [payload,signature,extra]=ticket.split('.');if(extra||!payload||!signature||!/^[a-f0-9]{64}$/.test(signature))return null;
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
  const bytes=Uint8Array.from(signature.match(/../g)!,x=>parseInt(x,16));
  if(!await crypto.subtle.verify('HMAC',key,bytes,new TextEncoder().encode(payload)))return null;
  const t=JSON.parse(decodeURIComponent(atob(payload)));
  const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if(t.origin!==origin||t.ua!==ua||!uuid.test(t.page_view_id)||!uuid.test(t.session_id)||typeof t.path!=='string'||!/^\/[^?#\s]*$/.test(t.path)||t.path.length>500||!Number.isFinite(t.issued)||now-t.issued<5000||now-t.issued>1800000)return null;
  return {page_view_id:t.page_view_id as string,session_id:t.session_id as string,path:t.path as string};
 }catch{return null;}
}
/** Called only after the feature has inserted a genuinely new membership/subscription. */
export async function recordVerifiedSignup(db:any,req:Request,ticket:unknown,kind:'newsletter'|'community',id:string){
 try{
  const proof=await verifySignupTicket(Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')??'',ticket,req.headers.get('origin')??'',req.headers.get('user-agent')??'');if(!proof)return;
  const auth=req.headers.get('authorization')??'';
  if(auth.startsWith('Bearer ')&&auth.slice(7).split('.').length===3){const {data,error}=await db.auth.getUser(auth.slice(7));if(error||!data.user)return;const r=await db.from('user_roles').select('role').eq('user_id',data.user.id);if(r.error||r.data?.some((x:any)=>['admin','super_admin'].includes(x.role)))return;}
  const {data,error}=await db.from('analytics_events').select('id').eq('page_view_id',proof.page_view_id).eq('session_id',proof.session_id).eq('path',proof.path).eq('type','view').maybeSingle();if(error||!data)return;
  await db.from('analytics_conversions').upsert({...proof,kind,conversion_key:`${kind}:${id}`},{onConflict:'conversion_key',ignoreDuplicates:true});
 }catch{/* Measurement never changes the signup response. */}
}
