import * as React from 'npm:react@18.3.1'
import { renderAsync } from 'npm:@react-email/components@0.0.22'
import { EmailAPIError, sendLovableEmail } from 'npm:@lovable.dev/email-js@0.4.0'
import { template } from '../_shared/transactional-email-templates/newsletter-custom.tsx'
import { recordEmailOutcome } from '../_shared/email-audit.ts'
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
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    if (!SUPABASE_URL) throw new Error("Server configuration missing");
    const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!SERVICE_ROLE) throw new Error("Server configuration missing");
    const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");
    if (!ANON_KEY) throw new Error("Server configuration missing");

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
        const idempotencyKey = `campaign-${campaignId}-${sub.id}`;
        const element = React.createElement(template.component, {
          subject: campaign.subject, intro_html: introHtml, articles,
        });
        const html = await renderAsync(element);
        const text = await renderAsync(element, { plainText: true });
        const apiKey = Deno.env.get('LOVABLE_API_KEY');
        if (!apiKey) throw new Error('Email configuration missing');
        let didSend = false;
        for (;;) {
          try {
            await sendLovableEmail({
              to: sub.email,
              from: 'the-redemption-herald <noreply@messiahera.com>',
              sender_domain: 'connect.messiahera.com',
              subject: campaign.subject?.trim() || 'Update from MESSIAHERA',
              html, text, purpose: 'transactional', label: 'newsletter-custom',
              idempotency_key: idempotencyKey,
            }, { apiKey, sendUrl: Deno.env.get('LOVABLE_SEND_URL') });
            didSend = true;
            await recordEmailOutcome('newsletter-custom', sub.email, 'sent', idempotencyKey);
            break;
          } catch (error) {
            if (error instanceof EmailAPIError && error.code === 'recipient_suppressed') {
              await recordEmailOutcome('newsletter-custom', sub.email, 'suppressed', idempotencyKey);
              break;
            }
            if (error instanceof EmailAPIError && error.status === 429) {
              await new Promise((resolve) => setTimeout(resolve, (error.retryAfterSeconds ?? 60) * 1000));
              continue;
            }
            await recordEmailOutcome('newsletter-custom', sub.email, 'failed', idempotencyKey,
              error instanceof Error ? error.message : String(error));
            throw error;
          }
        }
        if (didSend) {
          sent++;
          await admin
            .from("newsletter_subscribers")
            .update({ last_sent_at: new Date().toISOString() })
            .eq("id", sub.id);
        }
      } catch (e) {
        console.error("Campaign send failed:", e);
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
