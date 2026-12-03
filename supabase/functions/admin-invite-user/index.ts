import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const VALID_PERMS = new Set([
  "articles","newsletter","community","contacts","inbox",
  "whatsapp","donations","site_content","analytics","views","manage_users",
]);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;

    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!token) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userClient = createClient(SUPABASE_URL, ANON, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data: claims, error: claimsErr } = await userClient.auth.getClaims(token);
    if (claimsErr || !claims?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const callerId = claims.claims.sub as string;

    const admin = createClient(SUPABASE_URL, SERVICE_ROLE);

    // Only super_admin may invite
    const { data: roleRow } = await admin
      .from("user_roles").select("role").eq("user_id", callerId)
      .eq("role", "super_admin").maybeSingle();
    if (!roleRow) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const email = String(body.email ?? "").trim().toLowerCase();
    const permissions: string[] = Array.isArray(body.permissions) ? body.permissions : [];
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return new Response(JSON.stringify({ error: "Invalid email" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const cleanPerms = Array.from(new Set(permissions.filter((p) => VALID_PERMS.has(p))));

    // Record/replace invite first so the auth trigger picks it up
    await admin.from("admin_invites").insert({
      email, permissions: cleanPerms, invited_by: callerId,
    });

    // Check if user already exists
    const { data: existing } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    const existingUser = existing?.users?.find((u) => u.email?.toLowerCase() === email);

    if (existingUser) {
      // Apply role + perms immediately
      await admin.from("user_roles").upsert(
        { user_id: existingUser.id, role: "admin" },
        { onConflict: "user_id,role" },
      );
      // Replace permissions
      await admin.from("admin_permissions").delete().eq("user_id", existingUser.id);
      if (cleanPerms.length) {
        await admin.from("admin_permissions").insert(
          cleanPerms.map((p) => ({ user_id: existingUser.id, permission_key: p })),
        );
      }
      await admin.from("admin_invites")
        .update({ accepted_at: new Date().toISOString() })
        .eq("email", email).is("accepted_at", null);

      return new Response(JSON.stringify({ success: true, mode: "existing_user_granted" }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Otherwise send invite email
    const ALLOWED_ORIGINS = ["https://messiahera.com", "https://www.messiahera.com", "https://messiahera.lovable.app", "https://id-preview--a50b2b3a-76bc-47d1-a3c0-9755976b9c90.lovable.app"];
    const requested = req.headers.get("origin") ?? "";
    const origin = ALLOWED_ORIGINS.includes(requested) ? requested : "https://messiahera.com";
    const { error: inviteErr } = await admin.auth.admin.inviteUserByEmail(email, {
      redirectTo: `${origin}/reset-password`,
      data: { admin_invite: true, permissions: cleanPerms },
    });
    if (inviteErr) {
      return new Response(JSON.stringify({ error: inviteErr.message }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true, mode: "invited" }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String((e as Error).message ?? e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
