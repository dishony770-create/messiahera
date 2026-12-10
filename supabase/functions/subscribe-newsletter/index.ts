import { recordVerifiedSignup } from '../_shared/qualified-signup.ts'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { sendFeatureEmail } from '../_shared/send-feature-email.ts'
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { z } from "https://esm.sh/zod@3.23.8";

const BodySchema = z.object({
  analytics: z.object({ticket:z.string().max(3000)}).optional(),
  email: z.string().trim().email().max(255).toLowerCase(),
  // Page the visitor subscribed from; only same-site paths are kept.
  source_url: z.string().trim().max(300).regex(/^\/[^\s]*$/).optional(),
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
    const { email, source_url, analytics } = parsed.data;

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    if (!SUPABASE_URL) throw new Error("Server configuration missing");
    const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!SERVICE_ROLE) throw new Error("Server configuration missing");
    const admin = createClient(SUPABASE_URL, SERVICE_ROLE);

    // Upsert subscriber (re-activate if previously unsubscribed)
    const { data: existing } = await admin
      .from("newsletter_subscribers")
      .select("id, unsubscribed_at")
      .eq("email", email)
      .maybeSingle();

    let isNew = false;
    if (!existing) {
      const { data: inserted, error: insErr } = await admin
        .from("newsletter_subscribers")
        .insert({ email, source_url: source_url ?? null }).select("id").single();
      if (insErr) {
        console.error("Insert error:", insErr);
        return new Response(JSON.stringify({ error: "Could not subscribe" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      isNew = true;
      await recordVerifiedSignup(admin, req, analytics?.ticket, "newsletter", inserted.id);
    }
    // Unsubscribed addresses are never re-activated from this public form:
    // the requester has not proven they own the address.

    // Send welcome only on (re)activation
    if (isNew) {
      try {
        await sendFeatureEmail("newsletter-welcome", email, {
            idempotencyKey: `newsletter-welcome-${email}-${Date.now()}`,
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
