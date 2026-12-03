import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/twilio";

const BodySchema = z.object({
  conversation_id: z.string().uuid(),
  body: z.string().min(1).max(1500),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  const userClient = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: authHeader } },
  });
  const token = authHeader.replace("Bearer ", "");
  const { data: claimsData, error: claimsErr } = await userClient.auth.getClaims(token);
  if (claimsErr || !claimsData?.claims) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
  const userId = claimsData.claims.sub;

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: allowed, error: permErr } = await admin.rpc("has_permission", { _user_id: userId, _key: "whatsapp" });
  if (permErr || allowed !== true) {
    return new Response(JSON.stringify({ error: "Forbidden" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  const parsed = BodySchema.safeParse(await req.json());
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: parsed.error.flatten() }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
  const { conversation_id, body } = parsed.data;

  const { data: conv } = await admin.from("wa_conversations").select("*").eq("id", conversation_id).maybeSingle();
  if (!conv) return new Response(JSON.stringify({ error: "Conversation not found" }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  const TWILIO_API_KEY = Deno.env.get("TWILIO_API_KEY");
  const FROM = Deno.env.get("TWILIO_WHATSAPP_FROM");
  if (!LOVABLE_API_KEY || !TWILIO_API_KEY || !FROM) {
    return new Response(JSON.stringify({ error: "Twilio not configured" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  const res = await fetch(`${GATEWAY_URL}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "X-Connection-Api-Key": TWILIO_API_KEY,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ To: `whatsapp:${conv.wa_phone}`, From: FROM, Body: body }),
  });
  const data = await res.json();
  if (!res.ok) {
    console.error("Twilio send failed", res.status, data);
    return new Response(JSON.stringify({ error: `Twilio error: ${JSON.stringify(data)}` }), { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  await admin.from("wa_messages").insert({
    conversation_id, direction: "out", sender: "admin", body, twilio_sid: data.sid,
  });
  await admin.from("wa_conversations").update({ last_message_at: new Date().toISOString(), unread_count: 0, status: "human" }).eq("id", conversation_id);

  return new Response(JSON.stringify({ success: true, sid: data.sid }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
});
