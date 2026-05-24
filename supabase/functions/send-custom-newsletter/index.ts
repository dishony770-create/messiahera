import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SITE_URL = "https://messiahera.com";

// Minimal, conservative markdown -> HTML for newsletter intros.
// Admin-only input (RLS), but still escape and only allow basic constructs.
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function markdownToHtml(md: string): string {
  if (!md) return "";
  const escaped = escapeHtml(md);
  // Paragraphs (blank line separated)
  const blocks = escaped.split(/\n{2,}/).map((block) => {
    let b = block.trim();
    if (!b) return "";
    // headings
    if (/^###\s+/.test(b)) return `<h3>${b.replace(/^###\s+/, "")}</h3>`;
    if (/^##\s+/.test(b)) return `<h2>${b.replace(/^##\s+/, "")}</h2>`;
    if (/^#\s+/.test(b)) return `<h2>${b.replace(/^#\s+/, "")}</h2>`;
    // list
    if (/^([-*])\s+/m.test(b)) {
      const items = b
        .split("\n")
        .map((l) => l.replace(/^([-*])\s+/, "").trim())
        .filter(Boolean)
        .map((l) => `<li>${inline(l)}</li>`)
        .join("");
      return `<ul>${items}</ul>`;
    }
    return `<p>${inline(b.replace(/\n/g, "<br/>"))}</p>`;
  });
  return blocks.filter(Boolean).join("\n");
}

function inline(s: string): string {
  // bold
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  // italic
  s = s.replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>");
  // links [text](url) - url must be http(s)
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>');
  return s;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;

    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!token) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const isServiceRole = token === SERVICE_ROLE;
    if (!isServiceRole) {
      const userClient = createClient(SUPABASE_URL, ANON_KEY, {
        global: { headers: { Authorization: `Bearer ${token}` } },
      });
      const { data: claimsData, error: claimsErr } = await userClient.auth.getClaims(token);
      if (claimsErr || !claimsData?.claims) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const adminCheckClient = createClient(SUPABASE_URL, SERVICE_ROLE);
      const { data: roleRow } = await adminCheckClient
        .from("user_roles")
        .select("role")
        .eq("user_id", claimsData.claims.sub)
        .eq("role", "admin")
        .maybeSingle();
      if (!roleRow) {
        return new Response(JSON.stringify({ error: "Forbidden" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    const body = await req.json().catch(() => ({}));
    const campaignId = body?.campaign_id as string | undefined;
    if (!campaignId) {
      return new Response(JSON.stringify({ error: "campaign_id required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(SUPABASE_URL, SERVICE_ROLE);

    const { data: campaign, error: cErr } = await admin
      .from("newsletter_campaigns")
      .select("*")
      .eq("id", campaignId)
      .maybeSingle();
    if (cErr || !campaign) {
      return new Response(JSON.stringify({ error: "Campaign not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (campaign.status === "sent") {
      return new Response(JSON.stringify({ ok: true, alreadySent: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Mark as sending
    await admin
      .from("newsletter_campaigns")
      .update({ status: "sending" })
      .eq("id", campaignId);

    // Resolve articles
    let articles: { title: string; excerpt?: string; url: string }[] = [];
    if (Array.isArray(campaign.article_ids) && campaign.article_ids.length > 0) {
      const { data: arts } = await admin
        .from("cms_articles")
        .select("id, title, excerpt")
        .in("id", campaign.article_ids);
      articles = (arts ?? []).map((a) => ({
        title: a.title,
        excerpt: (a.excerpt || "").slice(0, 240),
        url: `${SITE_URL}/articles/${a.id}`,
      }));
    }

    const introHtml = markdownToHtml(campaign.body_markdown || "");

    // Active subscribers
    const { data: subs, error: sErr } = await admin
      .from("newsletter_subscribers")
      .select("id, email")
      .is("unsubscribed_at", null);
    if (sErr) {
      await admin.from("newsletter_campaigns").update({ status: "failed" }).eq("id", campaignId);
      return new Response(JSON.stringify({ error: "Subscriber query failed" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!subs || subs.length === 0) {
      await admin
        .from("newsletter_campaigns")
        .update({ status: "sent", sent_at: new Date().toISOString(), recipient_count: 0 })
        .eq("id", campaignId);
      return new Response(JSON.stringify({ success: true, sent: 0, total: 0, reason: "no_subscribers" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let sent = 0;
    for (const sub of subs) {
      try {
        const { error } = await admin.functions.invoke("send-transactional-email", {
          body: {
            templateName: "newsletter-custom",
            recipientEmail: sub.email,
            idempotencyKey: `campaign-${campaignId}-${sub.id}`,
            templateData: {
              subject: campaign.subject,
              intro_html: introHtml,
              articles,
            },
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

    await admin
      .from("newsletter_campaigns")
      .update({
        status: "sent",
        sent_at: new Date().toISOString(),
        recipient_count: sent,
      })
      .eq("id", campaignId);

    return new Response(
      JSON.stringify({ success: true, sent, total: subs.length }),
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
