import { useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type PermissionKey =
  | "articles" | "newsletter" | "community" | "contacts" | "inbox"
  | "whatsapp" | "donations" | "site_content" | "analytics" | "views" | "manage_users";

export const useAuth = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [permissions, setPermissions] = useState<Set<PermissionKey>>(new Set());
  const [emailVerified, setEmailVerified] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadRoles = async (userId: string, verified: boolean) => {
    const [{ data: roles }, { data: perms }] = await Promise.all([
      supabase.from("user_roles").select("role").eq("user_id", userId),
      supabase.from("admin_permissions").select("permission_key").eq("user_id", userId),
    ]);
    const rs = (roles ?? []).map((r) => r.role);
    const isSuper = rs.includes("super_admin");
    const isAdm = isSuper || rs.includes("admin");
    setIsSuperAdmin(verified && isSuper);
    setIsAdmin(verified && isAdm);
    setPermissions(new Set((perms ?? []).map((p) => p.permission_key as PermissionKey)));
  };

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      setUser(s?.user ?? null);
      const verified = !!s?.user?.email_confirmed_at;
      setEmailVerified(verified);
      if (s?.user) {
        setTimeout(() => loadRoles(s.user.id, verified), 0);
      } else {
        setIsAdmin(false);
        setIsSuperAdmin(false);
        setPermissions(new Set());
      }
    });

    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      const verified = !!data.session?.user?.email_confirmed_at;
      setEmailVerified(verified);
      if (data.session?.user) {
        await loadRoles(data.session.user.id, verified);
      }
      setLoading(false);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const can = (key: PermissionKey) => isSuperAdmin || permissions.has(key);

  return { session, user, isAdmin, isSuperAdmin, permissions, can, emailVerified, loading };
};
