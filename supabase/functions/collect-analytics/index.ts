import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { blockedReason, eligibleTime, excludedPath } from './policy.ts';

const url = Deno.env.get('SUPABASE_URL')!;
const secret = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const db = createClient(url, secret, { auth: { persistSession: false } });
const encoder = new TextEncoder();
const key = crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign','verify']);
const common = { js: z.literal(true), webdriver: z.boolean(), path: z.string().max(500).regex(/^\/[^?#\s]*$/) };
const schema = z.discriminatedUnion('action', [
  z.object({ ...common, action: z.literal('begin'), session_id: z.string().uuid(), page_view_id: z.string().uuid(), lang: z.enum(['en','he','fr','unknown']), referrer: z.string().max(200).nullable() }).strict(),
  z.object({ ...common, action: z.literal('event'), ticket: z.string().max(3000), type: z.enum(['view','read_50','read_90','engaged_time']), seconds: z.number().int().min(0).max(1800) }).strict(),
]);
const ticketSchema = z.object({ session_id:z.string().uuid(),page_view_id:z.string().uuid(),path:z.string(),lang:z.string(),referrer:z.string().nullable(),device:z.string(),issued:z.number(),origin:z.string(),ua:z.string() });
const json = (data: unknown, status=200) => new Response(JSON.stringify(data), {status,headers:{...corsHeaders,'Content-Type':'application/json','Cache-Control':'no-store'}});
const hex = (bytes: ArrayBuffer) => Array.from(new Uint8Array(bytes)).map(b=>b.toString(16).padStart(2,'0')).join('');
async function sign(payload: string) { return hex(await crypto.subtle.sign('HMAC',await key,encoder.encode(payload))); }
async function unpack(ticket: string) {
  const [payload, signature, extra] = ticket.split('.');
  if(extra || !payload || !signature || !/^[0-9a-f]{64}$/.test(signature)) return null;
  const bytes = Uint8Array.from(signature.match(/../g)!,x=>parseInt(x,16));
  if(!await crypto.subtle.verify('HMAC',await key,bytes,encoder.encode(payload))) return null;
  const parsed=ticketSchema.safeParse(JSON.parse(decodeURIComponent(atob(payload)))); return parsed.success?parsed.data:null;
}
Deno.serve(async req => {
  if(req.method==='OPTIONS') return new Response('ok',{headers:corsHeaders});
  if(req.method!=='POST') return json({error:'Method not allowed'},405);
  try {
    if(Number(req.headers.get('content-length')||0)>6000) return json({error:'Request too large'},413);
    const text=await req.text(); if(text.length>6000) return json({error:'Request too large'},413);
    const parsed=schema.safeParse(JSON.parse(text)); if(!parsed.success) return json({error:'Invalid event'},400);
    const b=parsed.data;
    const origin=req.headers.get('origin')||'';
    let host=''; try { const u=new URL(origin); if(u.protocol==='https:' || u.hostname==='localhost') host=u.hostname.toLowerCase(); } catch { /* blocked below */ }
    const ua=req.headers.get('user-agent')||'';
    const reason=blockedReason(host,ua,b.webdriver,b.js);
    if(reason) { await db.rpc('record_analytics_quality',{_reason:reason}); return json({accepted:false}); }
    if(excludedPath(b.path)) return json({accepted:false});
    const auth=req.headers.get('authorization');
    // A publishable key is not a user JWT. Any supplied user JWT must verify.
    if(auth?.startsWith('Bearer ') && auth.slice(7).split('.').length===3) {
      const {data,error}=await db.auth.getUser(auth.slice(7));
      if(error || !data.user) return json({error:'Invalid session'},401);
      const {data:roles,error:roleError}=await db.from('user_roles').select('role').eq('user_id',data.user.id);
      if(roleError) throw roleError;
      if(roles?.some(r=>r.role==='admin'||r.role==='super_admin')) { await db.rpc('record_analytics_quality',{_reason:'admin'}); return json({accepted:false}); }
    }
    if(b.action==='begin') {
      let referrer:string|null=null;
      if(b.referrer) { try { const u=new URL(b.referrer.includes('://')?b.referrer:`https://${b.referrer}`); referrer=u.hostname.slice(0,200); } catch { /* no raw URLs stored */ } }
      const device=/iPad|Tablet|PlayBook|Silk/i.test(ua)?'tablet':/Mobi|Android|iPhone|iPod|Phone/i.test(ua)?'mobile':'desktop';
      const payload=btoa(encodeURIComponent(JSON.stringify({session_id:b.session_id,page_view_id:b.page_view_id,path:b.path,lang:b.lang,referrer,device,issued:Date.now(),origin,ua})));
      return json({accepted:true,ticket:`${payload}.${await sign(payload)}`});
    }
    const ticket=await unpack(b.ticket);
    if(!ticket || ticket.path!==b.path || ticket.origin!==origin || ticket.ua!==ua) return json({error:'Invalid ticket'},400);
    if(!eligibleTime(ticket.issued,Date.now(),b.seconds)) { await db.rpc('record_analytics_quality',{_reason:'early'}); return json({accepted:false}); }
    const {data,error}=await db.rpc('record_qualified_event',{_page_view_id:ticket.page_view_id,_session_id:ticket.session_id,_path:ticket.path,_type:b.type,_seconds:b.seconds,_referrer:ticket.referrer,_device:ticket.device,_lang:ticket.lang});
    if(error) throw error;
    return json({accepted:data===true});
  } catch { return json({error:'Unable to record event'},400); }
});
