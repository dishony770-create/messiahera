import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/twilio";
const AI_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";

const SYSTEM_PROMPT = `אתה הבוט הרשמי של MESSIAHERA — אתר הפצת בשורת הגאולה והשבע מצוות בני נח של הרבי מליובאוויטש.
ענה בקצרה (1-3 משפטים), בחום ובאמונה. ענה בשפת השואל (עברית/אנגלית).
נושאים מותרים: 7 מצוות בני נח, הרבי מליובאוויטש, גאולה ומשיח, 770, פעילות התנועה, תרומות, יצירת קשר.
אם נשאלת שאלה הלכתית מעמיקה, פסיקה אישית, או נושא רגיש — אמור שתעביר נציג אנושי בקרוב.
לעולם אל תמציא מקורות או פסיקות. אל תיתן ייעוץ רפואי/משפטי/פיננסי.`;

async function computeTwilioSignature(authToken: string, url: string, params: Record<string, string>): Promise<string> {
  const sortedKeys = Object.keys(params).sort();
  let data = url;
  for (const k of sortedKeys) data += k + params[k];
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(authToken), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(sig)));
}

async function sendWhatsApp(to: string, body: string): Promise<string | null> {
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  const TWILIO_API_KEY = Deno.env.get("TWILIO_API_KEY");
  const FROM = Deno.env.get("TWILIO_WHATSAPP_FROM");
  if (!LOVABLE_API_KEY || !TWILIO_API_KEY || !FROM) {
    console.error("Missing Twilio/Lovable env vars");
    return null;
  }
  const res = await fetch(`${GATEWAY_URL}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "X-Connection-Api-Key": TWILIO_API_KEY,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ To: to, From: FROM, Body: body }),
  });
  const data = await res.json();
  if (!res.ok) {
    console.error("Twilio send failed", res.status, data);
    return null;
  }
  return data.sid ?? null;
}

async function aiReply(history: { role: string; content: string }[]): Promise<{ reply: string; escalate: boolean }> {
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  const fallback = { reply: "תודה על הפנייה! ניצור איתך קשר בקרוב.", escalate: true };
  if (!LOVABLE_API_KEY) return fallback;
  const res = await fetch(AI_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT + `\n\nהשב תמיד ב-JSON תקני בפורמט: {"reply": "...", "escalate": true|false}. סמן escalate=true אם השואל ביקש נציג, או אם השאלה הלכתית/אישית/רגישה/מעבר לידע שלך.` },
        ...history,
      ],
    }),
  });
  if (res.status === 429) return { reply: "אנחנו עמוסים כרגע — נציג יחזור אליך בהקדם 🙏", escalate: true };
  if (res.status === 402) return { reply: "תודה על הפנייה! נציג יחזור אליך בקרוב.", escalate: true };
  if (!res.ok) {
    console.error("AI failed", res.status, await res.text());
    return fallback;
  }
  const data = await res.json();
  const raw = data.choices?.[0]?.message?.content?.trim() || "";
  try {
    const parsed = JSON.parse(raw);
    return { reply: String(parsed.reply || "תודה על ההודעה!").slice(0, 1500), escalate: Boolean(parsed.escalate) };
  } catch {
    return { reply: raw || fallback.reply, escalate: false };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: corsHeaders });

  try {
    const rawBody = await req.text();
    const params: Record<string, string> = {};
    new URLSearchParams(rawBody).forEach((v, k) => { params[k] = v; });

    // Verify Twilio signature — REQUIRED. Missing token is a fatal misconfiguration.
    const authToken = Deno.env.get("TWILIO_AUTH_TOKEN");
    if (!authToken) {
      console.error("TWILIO_AUTH_TOKEN not configured — refusing webhook");
      return new Response("Service misconfigured", { status: 500, headers: corsHeaders });
    }
    const sigHeader = req.headers.get("X-Twilio-Signature");
    if (!sigHeader) return new Response("Missing signature", { status: 401, headers: corsHeaders });
    const expected = await computeTwilioSignature(authToken, req.url, params);
    if (expected !== sigHeader) {
      console.warn("Signature mismatch");
      return new Response("Invalid signature", { status: 401, headers: corsHeaders });
    }

    const fromRaw = params.From || ""; // e.g. "whatsapp:+15551234567"
    const body = (params.Body || "").trim();
    const profileName = params.ProfileName || null;
    const messageSid = params.MessageSid || null;
    const wa_phone = fromRaw.replace(/^whatsapp:/, "");

    if (!wa_phone || !body) {
      return new Response("<Response/>", { status: 200, headers: { ...corsHeaders, "Content-Type": "text/xml" } });
    }

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    // Find or create conversation
    let { data: conv } = await supabase.from("wa_conversations").select("*").eq("wa_phone", wa_phone).maybeSingle();
    if (!conv) {
      const ins = await supabase.from("wa_conversations").insert({
        wa_phone, display_name: profileName, status: "bot", last_message_at: new Date().toISOString(), unread_count: 1,
      }).select().single();
      conv = ins.data!;
    } else {
      await supabase.from("wa_conversations").update({
        last_message_at: new Date().toISOString(),
        unread_count: (conv.unread_count || 0) + 1,
        display_name: conv.display_name || profileName,
      }).eq("id", conv.id);
    }

    await supabase.from("wa_messages").insert({
      conversation_id: conv.id, direction: "in", sender: "user", body, twilio_sid: messageSid,
    });

    if (conv.status === "bot") {
      const { data: history } = await supabase.from("wa_messages")
        .select("sender, body").eq("conversation_id", conv.id)
        .order("created_at", { ascending: false }).limit(20);
      const ordered = (history || []).reverse().map((m) => ({
        role: m.sender === "user" ? "user" : "assistant",
        content: m.body,
      }));
      const { reply, escalate } = await aiReply(ordered);
      const sid = await sendWhatsApp(fromRaw, reply);
      await supabase.from("wa_messages").insert({
        conversation_id: conv.id, direction: "out", sender: "bot", body: reply, twilio_sid: sid,
      });
      const updates: Record<string, unknown> = { last_message_at: new Date().toISOString() };
      if (escalate) {
        updates.status = "human";
        updates.unread_count = (conv.unread_count || 0) + 1;
      }
      await supabase.from("wa_conversations").update(updates).eq("id", conv.id);
    }

    return new Response("<Response/>", { status: 200, headers: { ...corsHeaders, "Content-Type": "text/xml" } });
  } catch (e) {
    console.error("webhook error", e);
    return new Response("<Response/>", { status: 200, headers: { ...corsHeaders, "Content-Type": "text/xml" } });
  }
});
