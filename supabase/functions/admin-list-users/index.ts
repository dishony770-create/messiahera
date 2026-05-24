import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;

    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    if (!token) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const userClient = createClient(SUPABASE_URL, ANON, { global: { headers: { Authorization: `Bearer ${token}` } } });
    const { data: claims } = await userClient.auth.getClaims(token);
    if (!claims?.claims) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const callerId = claims.claims.sub as string;

    const admin = createClient(SUPABASE_URL, SERVICE_ROLE);
    const { data: roleRow } = await admin.from("user_roles").select("role").eq("user_id", callerId).eq("role", "super_admin").maybeSingle();
    if (!roleRow) return new Response(JSON.stringify({ error: "Forbidden" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    // Get all admin roles
    const { data: roles } = await admin.from("user_roles").select("user_id, role").in("role", ["admin", "super_admin"]);
    const ids = Array.from(new Set((roles ?? []).map((r) => r.user_id)));

    if (ids.length === 0) {
      return new Response(JSON.stringify({ users: [] }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const { data: perms } = await admin.from("admin_permissions").select("user_id, permission_key").in("user_id", ids);

    // Look up emails
    const { data: usersResp } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    const emailMap = new Map<string, string>();
    (usersResp?.users ?? []).forEach((u) => emailMap.set(u.id, u.email ?? ""));

    const users = ids.map((id) => {
      const userRoles = (roles ?? []).filter((r) => r.user_id === id).map((r) => r.role);
      const isSuper = userRoles.includes("super_admin");
      const userPerms = (perms ?? []).filter((p) => p.user_id === id).map((p) => p.permission_key);
      return {
        user_id: id,
        email: emailMap.get(id) ?? "(unknown)",
        is_super_admin: isSuper,
        permissions: isSuper ? "all" : userPerms,
      };
    });

    // Pending invites
    const { data: invites } = await admin.from("admin_invites").select("id, email, permissions, created_at, expires_at").is("accepted_at", null).gt("expires_at", new Date().toISOString()).order("created_at", { ascending: false });

    return new Response(JSON.stringify({ users, invites: invites ?? [] }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String((e as Error).message ?? e) }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
