import type { PermissionKey } from "@/hooks/use-auth";
import { LayoutDashboard, BarChart3, FileText, Eye, Mail, Inbox, Phone, Users, HandCoins, MessageCircle, ShieldCheck, Clock, History, Sparkles } from "lucide-react";

export const ADMIN_GROUPS = ["Insights & Overview", "Content", "Audience & Growth", "Communication", "System"] as const;
type AdminGroup = typeof ADMIN_GROUPS[number];
export type AdminNavItem = {
  title: string;
  url: string;
  icon: typeof LayoutDashboard;
  group?: AdminGroup;
  end?: boolean;
  perm?: PermissionKey;
  superOnly?: boolean;
};

// Ungrouped entries retain page titles/access but stay out of daily navigation.
export const ADMIN_NAV: AdminNavItem[] = [
  { title: "Dashboard", url: "/admin", icon: LayoutDashboard, end: true, group: "Insights & Overview" },
  { title: "Analytics", url: "/admin/analytics", icon: BarChart3, perm: "analytics", group: "Insights & Overview" },
  { title: "Content Insights", url: "/admin/analytics?tab=insights", icon: Sparkles, perm: "analytics", group: "Insights & Overview" },
  { title: "Pages SEO", url: "/admin/pages-seo", icon: FileText, perm: "site_content", group: "Content" },
  { title: "Articles", url: "/admin/articles", icon: FileText, perm: "articles", group: "Content" },
  { title: "Q&A", url: "/admin/qa", icon: MessageCircle, perm: "inbox", group: "Content" },
  { title: "Community", url: "/admin/community", icon: Users, perm: "community", group: "Audience & Growth" },
  { title: "Contacts", url: "/admin/contacts", icon: Phone, perm: "contacts", group: "Audience & Growth" },
  { title: "Newsletter", url: "/admin/newsletter", icon: Mail, perm: "newsletter", group: "Audience & Growth" },
  { title: "Inbox", url: "/admin/inbox", icon: Inbox, perm: "inbox", group: "Communication" },
  { title: "Gmail · AI", url: "/admin/gmail", icon: Mail, superOnly: true, group: "Communication" },
  { title: "Users & Permissions", url: "/admin/users", icon: ShieldCheck, perm: "manage_users", group: "System" },
  { title: "Audit Log", url: "/admin/audit-log", icon: History, perm: "manage_users", group: "System" },
  { title: "Cron Runs", url: "/admin/cron", icon: Clock, superOnly: true, group: "System" },
  { title: "Article Views", url: "/admin/views", icon: Eye, perm: "views" },
  { title: "Donations", url: "/admin/donations", icon: HandCoins, perm: "donations" },
  { title: "WhatsApp", url: "/admin/whatsapp", icon: MessageCircle, perm: "whatsapp" },
];

export function visibleAdminGroups(can: (permission: PermissionKey) => boolean, isSuperAdmin: boolean) {
  return ADMIN_GROUPS.map(title => ({ title, items: ADMIN_NAV.filter(item => item.group === title &&
    (item.superOnly ? isSuperAdmin : !item.perm || isSuperAdmin || can(item.perm)))
  })).filter(group => group.items.length > 0);
}

export function adminNavActive(item: AdminNavItem, pathname: string, search: string) {
  const [path, query] = item.url.split("?");
  if (item.end ? pathname !== path : pathname !== path && !pathname.startsWith(path + "/")) return false;
  if (path === "/admin/analytics") {
    return (new URLSearchParams(search).get("tab") === "insights") === !!query;
  }
  return true;
}

export function currentAdminNav(pathname: string, search: string) {
  return ADMIN_NAV.find(item => adminNavActive(item, pathname, search)) ?? ADMIN_NAV[0];
}