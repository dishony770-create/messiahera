import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Cron-only: only callable with the service role key.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (token !== SERVICE_ROLE) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(SUPABASE_URL, SERVICE_ROLE);

    const nowIso = new Date().toISOString();
    const { data: due, error } = await admin
      .from("newsletter_campaigns")
      .select("id, scheduled_at, status")
      .eq("status", "scheduled")
      .lte("scheduled_at", nowIso)
      .limit(20);

    if (error) {
      console.error("Query error:", error);
      return new Response(JSON.stringify({ error: "Query failed" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!due || due.length === 0) {
      return new Response(JSON.stringify({ success: true, processed: 0 }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let processed = 0;
    for (const c of due) {
      try {
        const { error: sendErr } = await admin.functions.invoke("send-custom-newsletter", {
          body: { campaign_id: c.id },
        });
        if (sendErr) {
          console.error(`Send failed for ${c.id}:`, sendErr);
          await admin.from("newsletter_campaigns").update({ status: "failed" }).eq("id", c.id);
        } else {
          processed++;
        }
      } catch (e) {
        console.error(`Invoke threw for ${c.id}:`, e);
        await admin.from("newsletter_campaigns").update({ status: "failed" }).eq("id", c.id);
      }
    }

    return new Response(JSON.stringify({ success: true, processed, total: due.length }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Unhandled error:", e);
    return new Response(JSON.stringify({ error: "Unexpected error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
