import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { z } from "https://esm.sh/zod@3.23.8";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const BodySchema = z.object({
  email: z.string().trim().email().max(255).toLowerCase(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const json = await req.json().catch(() => null);
    const parsed = BodySchema.safeParse(json);
    if (!parsed.success) {
      return new Response(
        JSON.stringify({ error: "Invalid email", details: parsed.error.flatten().fieldErrors }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }
    const { email } = parsed.data;

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(SUPABASE_URL, SERVICE_ROLE);

    // Check suppression
    const { data: suppressed } = await admin
      .from("suppressed_emails")
      .select("email")
      .eq("email", email)
      .maybeSingle();

    if (suppressed) {
      return new Response(
        JSON.stringify({ error: "This email cannot be subscribed. Please contact support." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Upsert subscriber (re-activate if previously unsubscribed)
    const { data: existing } = await admin
      .from("newsletter_subscribers")
      .select("id, unsubscribed_at")
      .eq("email", email)
      .maybeSingle();

    let isNew = false;
    if (!existing) {
      const { error: insErr } = await admin
        .from("newsletter_subscribers")
        .insert({ email });
      if (insErr) {
        console.error("Insert error:", insErr);
        return new Response(JSON.stringify({ error: "Could not subscribe" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      isNew = true;
    } else if (existing.unsubscribed_at) {
      await admin
        .from("newsletter_subscribers")
        .update({ unsubscribed_at: null, subscribed_at: new Date().toISOString() })
        .eq("id", existing.id);
      isNew = true;
    }

    // Send welcome only on (re)activation
    if (isNew) {
      try {
        await admin.functions.invoke("send-transactional-email", {
          body: {
            templateName: "newsletter-welcome",
            recipientEmail: email,
            idempotencyKey: `newsletter-welcome-${email}-${Date.now()}`,
          },
        });
      } catch (e) {
        console.error("Welcome email invoke failed:", e);
      }
    }

    return new Response(
      JSON.stringify({ success: true, isNew }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error("Unhandled error:", e);
    return new Response(JSON.stringify({ error: "Unexpected error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
