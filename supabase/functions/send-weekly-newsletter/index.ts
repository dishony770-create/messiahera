import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SITE_URL = "https://moshiachlife.com";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(SUPABASE_URL, SERVICE_ROLE);

    // Determine the lookback window: 8 days back covers a weekly cron that runs slightly late
    const since = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString();

    const { data: articles, error: artErr } = await admin
      .from("cms_articles")
      .select("id, slug, title, excerpt, published_at")
      .eq("status", "published")
      .gte("published_at", since)
      .order("published_at", { ascending: false })
      .limit(20);

    if (artErr) {
      console.error("Articles query error:", artErr);
      return new Response(JSON.stringify({ error: "Articles query failed" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!articles || articles.length === 0) {
      return new Response(
        JSON.stringify({ success: true, sent: 0, reason: "no_new_articles" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const digestArticles = articles.map((a) => ({
      title: a.title,
      excerpt: (a.excerpt || "").slice(0, 240),
      url: `${SITE_URL}/articles/${a.id}`,
    }));

    // Active subscribers
    const { data: subs, error: subErr } = await admin
      .from("newsletter_subscribers")
      .select("id, email")
      .is("unsubscribed_at", null);

    if (subErr) {
      console.error("Subscribers query error:", subErr);
      return new Response(JSON.stringify({ error: "Subscribers query failed" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!subs || subs.length === 0) {
      return new Response(
        JSON.stringify({ success: true, sent: 0, reason: "no_subscribers" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Idempotency key bucket = ISO week (so reruns don't duplicate)
    const now = new Date();
    const weekKey = `${now.getUTCFullYear()}-${Math.floor(
      (Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) -
        Date.UTC(now.getUTCFullYear(), 0, 1)) /
        (7 * 24 * 60 * 60 * 1000),
    )}`;

    let sent = 0;
    for (const sub of subs) {
      try {
        const { error } = await admin.functions.invoke("send-transactional-email", {
          body: {
            templateName: "newsletter-weekly-digest",
            recipientEmail: sub.email,
            idempotencyKey: `digest-${weekKey}-${sub.id}`,
            templateData: { articles: digestArticles },
          },
        });
        if (error) {
          console.error(`Send failed for ${sub.email}:`, error);
        } else {
          sent++;
          await admin
            .from("newsletter_subscribers")
            .update({ last_sent_at: new Date().toISOString() })
            .eq("id", sub.id);
        }
      } catch (e) {
        console.error(`Invoke threw for ${sub.email}:`, e);
      }
    }

    return new Response(
      JSON.stringify({ success: true, sent, total: subs.length, articles: digestArticles.length }),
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
