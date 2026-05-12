import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { z } from "https://esm.sh/zod@3.23.8";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const GMAIL_GATEWAY = "https://connector-gateway.lovable.dev/google_mail/gmail/v1";
const TARGET_EMAIL = "moshiachlifecontact@gmail.com";

const BodySchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  subject: z.string().trim().min(1).max(200),
  message: z.string().trim().min(1).max(5000),
});

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function encodeHeader(value: string): string {
  // RFC 2047 encoded-word for non-ASCII / safety
  if (/^[\x20-\x7E]*$/.test(value)) return value;
  const b64 = btoa(unescape(encodeURIComponent(value)));
  return `=?UTF-8?B?${b64}?=`;
}

function buildRawEmail(opts: {
  from: string;
  to: string;
  replyTo: string;
  subject: string;
  html: string;
  text: string;
}): string {
  const boundary = `boundary_${crypto.randomUUID().replace(/-/g, "")}`;
  const lines = [
    `From: ${opts.from}`,
    `To: ${opts.to}`,
    `Reply-To: ${opts.replyTo}`,
    `Subject: ${encodeHeader(opts.subject)}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: 7bit",
    "",
    opts.text,
    "",
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    "Content-Transfer-Encoding: 7bit",
    "",
    opts.html,
    "",
    `--${boundary}--`,
    "",
  ];
  const raw = lines.join("\r\n");
  // base64url
  return btoa(unescape(encodeURIComponent(raw)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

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
        JSON.stringify({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }
    const { name, email, subject, message } = parsed.data;

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const GOOGLE_MAIL_API_KEY = Deno.env.get("GOOGLE_MAIL_API_KEY");

    const admin = createClient(SUPABASE_URL, SERVICE_ROLE);

    // Rate limit: max 5 submissions per email in last 10 minutes
    const tenMinAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { count } = await admin
      .from("contact_submissions")
      .select("id", { count: "exact", head: true })
      .eq("email", email)
      .gte("created_at", tenMinAgo);

    if ((count ?? 0) >= 5) {
      return new Response(
        JSON.stringify({ error: "Too many submissions. Please try again later." }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Save to DB first so submission is never lost
    const { data: row, error: insertErr } = await admin
      .from("contact_submissions")
      .insert({ name, email, subject, message })
      .select("id, created_at")
      .single();

    if (insertErr) {
      console.error("DB insert error:", insertErr);
      return new Response(
        JSON.stringify({ error: "Could not save your message. Please try again." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Send email via Gmail connector
    let emailSent = false;
    if (LOVABLE_API_KEY && GOOGLE_MAIL_API_KEY) {
      try {
        const safeName = escapeHtml(name);
        const safeEmail = escapeHtml(email);
        const safeSubject = escapeHtml(subject);
        const safeMessage = escapeHtml(message).replace(/\n/g, "<br/>");
        const when = new Date(row!.created_at).toUTCString();

        const html = `<!doctype html><html><body style="font-family:Georgia,serif;color:#1a1a1a;background:#faf7f0;padding:24px;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e7dfc9;border-radius:4px;padding:32px;">
    <h2 style="font-family:Georgia,serif;color:#7a1f2b;margin:0 0 16px;">New Contact Submission</h2>
    <p style="color:#666;margin:0 0 24px;font-size:13px;">${when}</p>
    <table style="width:100%;border-collapse:collapse;font-size:15px;">
      <tr><td style="padding:8px 0;color:#888;width:90px;">Name</td><td style="padding:8px 0;"><strong>${safeName}</strong></td></tr>
      <tr><td style="padding:8px 0;color:#888;">Email</td><td style="padding:8px 0;"><a href="mailto:${safeEmail}" style="color:#7a1f2b;">${safeEmail}</a></td></tr>
      <tr><td style="padding:8px 0;color:#888;">Subject</td><td style="padding:8px 0;">${safeSubject}</td></tr>
    </table>
    <hr style="border:none;border-top:1px solid #e7dfc9;margin:24px 0;"/>
    <div style="white-space:pre-wrap;line-height:1.6;font-size:15px;">${safeMessage}</div>
    <hr style="border:none;border-top:1px solid #e7dfc9;margin:24px 0;"/>
    <p style="color:#999;font-size:12px;margin:0;">Reply directly to this email to respond to ${safeName}.</p>
  </div>
</body></html>`;

        const text = [
          "New Contact Submission",
          when,
          "",
          `Name:    ${name}`,
          `Email:   ${email}`,
          `Subject: ${subject}`,
          "",
          "Message:",
          message,
          "",
          `Reply directly to this email to respond to ${name}.`,
        ].join("\n");

        const raw = buildRawEmail({
          from: `Geulah Contact Form <${TARGET_EMAIL}>`,
          to: TARGET_EMAIL,
          replyTo: `${name} <${email}>`,
          subject: `[Geulah Contact][MSG-${row!.id.replace(/-/g, "").slice(0, 8).toUpperCase()}] ${subject}`,
          html,
          text,
        });

        const resp = await fetch(`${GMAIL_GATEWAY}/users/me/messages/send`, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${LOVABLE_API_KEY}`,
            "X-Connection-Api-Key": GOOGLE_MAIL_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ raw }),
        });

        if (!resp.ok) {
          const errText = await resp.text();
          console.error(`Gmail send failed [${resp.status}]: ${errText}`);
        } else {
          emailSent = true;
        }
      } catch (e) {
        console.error("Gmail send threw:", e);
      }
    } else {
      console.warn("Missing Gmail credentials; submission saved but no email sent.");
    }

    return new Response(
      JSON.stringify({ success: true, id: row!.id, emailSent }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error("Unhandled error:", e);
    return new Response(
      JSON.stringify({ error: "Unexpected error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
