import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, type PermissionKey } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Loader2, Trash2, Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

type AdminUser = {
  user_id: string;
  email: string;
  is_super_admin: boolean;
  permissions: string[] | "all";
};

type Invite = {
  id: string;
  email: string;
  permissions: string[];
  created_at: string;
  expires_at: string;
};

const ALL_PERMS: { key: PermissionKey; label: string; desc: string }[] = [
  { key: "articles", label: "Articles", desc: "Create, edit, publish articles" },
  { key: "newsletter", label: "Newsletter", desc: "Subscribers and campaigns" },
  { key: "community", label: "Community", desc: "Community members list" },
  { key: "contacts", label: "Contacts", desc: "Contact form submissions" },
  { key: "inbox", label: "Inbox", desc: "Internal inbox" },
  { key: "whatsapp", label: "WhatsApp", desc: "WhatsApp conversations" },
  { key: "donations", label: "Donations", desc: "View donations" },
  { key: "site_content", label: "Site Content", desc: "Edit homepage and site copy" },
  { key: "analytics", label: "Analytics", desc: "Traffic and share analytics" },
  { key: "views", label: "Article Views", desc: "Manage view counts" },
  { key: "manage_users", label: "Manage Users", desc: "Invite and remove admins" },
];

const AdminUsers = () => {
  const { isSuperAdmin, loading: authLoading, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [invitePerms, setInvitePerms] = useState<Set<PermissionKey>>(new Set(["articles"]));
  const [inviting, setInviting] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.functions.invoke("admin-list-users");
    if (error) {
      toast.error("Failed to load users");
    } else {
      setUsers(data?.users ?? []);
      setInvites(data?.invites ?? []);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!authLoading && isSuperAdmin) load();
  }, [authLoading, isSuperAdmin]);

  if (authLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }
  if (!isSuperAdmin) return <Navigate to="/admin" replace />;

  const togglePerm = async (u: AdminUser, key: PermissionKey, enabled: boolean) => {
    if (u.is_super_admin) return;
    setBusy(`${u.user_id}-${key}`);
    if (enabled) {
      const { error } = await supabase
        .from("admin_permissions")
        .insert({ user_id: u.user_id, permission_key: key });
      if (error && !error.message.includes("duplicate")) {
        toast.error(error.message);
        setBusy(null);
        return;
      }
    } else {
      const { error } = await supabase
        .from("admin_permissions")
        .delete()
        .eq("user_id", u.user_id)
        .eq("permission_key", key);
      if (error) {
        toast.error(error.message);
        setBusy(null);
        return;
      }
    }
    setUsers((prev) =>
      prev.map((x) => {
        if (x.user_id !== u.user_id || x.permissions === "all") return x;
        const list = new Set(x.permissions);
        if (enabled) list.add(key);
        else list.delete(key);
        return { ...x, permissions: Array.from(list) };
      }),
    );
    setBusy(null);
  };

  const sendInvite = async () => {
    const email = inviteEmail.trim().toLowerCase();
    if (!email) return;
    setInviting(true);
    const { data, error } = await supabase.functions.invoke("admin-invite-user", {
      body: { email, permissions: Array.from(invitePerms) },
    });
    setInviting(false);
    if (error || data?.error) {
      toast.error(error?.message || data?.error || "Failed to invite");
      return;
    }
    toast.success(
      data?.mode === "existing_user_granted"
        ? "User already existed — granted admin"
        : "Invitation sent",
    );
    setInviteEmail("");
    setInvitePerms(new Set(["articles"]));
    load();
  };

  const revoke = async (u: AdminUser) => {
    if (u.user_id === user?.id) {
      toast.error("You cannot remove yourself");
      return;
    }
    if (!confirm(`Remove admin access for ${u.email}?`)) return;
    const { data, error } = await supabase.functions.invoke("admin-revoke-user", {
      body: { user_id: u.user_id },
    });
    if (error || data?.error) {
      toast.error(error?.message || data?.error || "Failed");
      return;
    }
    toast.success("Admin removed");
    load();
  };

  return (
    <section className="container py-8 space-y-8">
      <div>
        <h2 className="font-serif text-3xl">Users &amp; Permissions</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Invite additional admins and toggle exactly which sections each one can access.
        </p>
      </div>

      {/* Invite form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-xl">
            <Mail className="h-5 w-5" /> Invite admin
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <div>
              <Label htmlFor="invite-email">Email</Label>
              <Input
                id="invite-email"
                type="email"
                placeholder="name@example.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={sendInvite} disabled={inviting || !inviteEmail}>
                {inviting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Send invite
              </Button>
            </div>
          </div>
          <div>
            <Label>Permissions to grant</Label>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {ALL_PERMS.map((p) => {
                const on = invitePerms.has(p.key);
                return (
                  <label
                    key={p.key}
                    className="flex items-start gap-3 rounded-md border border-border p-3 hover:bg-muted/40 cursor-pointer"
                  >
                    <Switch
                      checked={on}
                      onCheckedChange={(v) => {
                        const next = new Set(invitePerms);
                        if (v) next.add(p.key);
                        else next.delete(p.key);
                        setInvitePerms(next);
                      }}
                    />
                    <div>
                      <p className="text-sm font-medium">{p.label}</p>
                      <p className="text-xs text-muted-foreground">{p.desc}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pending invites */}
      {invites.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-xl">Pending invites</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {invites.map((inv) => (
                <li key={inv.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium">{inv.email}</p>
                    <p className="text-xs text-muted-foreground">
                      {inv.permissions.length} permission(s) • expires{" "}
                      {new Date(inv.expires_at).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge variant="secondary">Pending</Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Admin list */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-xl">
            <ShieldCheck className="h-5 w-5" /> Admins
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-accent" />
            </div>
          ) : (
            <div className="space-y-6">
              {users.map((u) => (
                <div key={u.user_id} className="rounded-lg border border-border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-medium">{u.email}</p>
                      <div className="mt-1 flex items-center gap-2">
                        {u.is_super_admin && (
                          <Badge className="bg-accent text-accent-foreground">Super Admin</Badge>
                        )}
                        {u.user_id === user?.id && <Badge variant="outline">You</Badge>}
                      </div>
                    </div>
                    {!u.is_super_admin && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => revoke(u)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="mr-1 h-4 w-4" />
                        Remove
                      </Button>
                    )}
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {ALL_PERMS.map((p) => {
                      const enabled =
                        u.permissions === "all" || u.permissions.includes(p.key);
                      const disabled =
                        u.is_super_admin || busy === `${u.user_id}-${p.key}`;
                      return (
                        <label
                          key={p.key}
                          className="flex items-center justify-between gap-3 rounded-md border border-border p-2"
                        >
                          <div>
                            <p className="text-sm">{p.label}</p>
                          </div>
                          <Switch
                            checked={enabled}
                            disabled={disabled}
                            onCheckedChange={(v) => togglePerm(u, p.key, v)}
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
};

export default AdminUsers;
