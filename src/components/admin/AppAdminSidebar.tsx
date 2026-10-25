import { NavLink, useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  BarChart3,
  FileText,
  Eye,
  Mail,
  Inbox,
  Phone,
  Users,
  HandCoins,
  MessageCircle,
  Settings,
  Home,
  ShieldCheck,
  Clock,
  History,
} from "lucide-react";
import type { PermissionKey } from "@/hooks/use-auth";
import { useAuth } from "@/hooks/use-auth";

type NavItem = {
  title: string;
  url: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
  perm?: PermissionKey; // undefined = always visible to any admin
  superOnly?: boolean;
};

export const ADMIN_NAV: NavItem[] = [
  { title: "Dashboard", url: "/admin", icon: LayoutDashboard, end: true },
  { title: "Analytics", url: "/admin/analytics", icon: BarChart3, perm: "analytics" },
  { title: "Articles", url: "/admin/articles", icon: FileText, perm: "articles" },
  { title: "Article Views", url: "/admin/views", icon: Eye, perm: "views" },
  { title: "Newsletter", url: "/admin/newsletter", icon: Mail, perm: "newsletter" },
  { title: "Inbox", url: "/admin/inbox", icon: Inbox, perm: "inbox" },
  { title: "Gmail · AI", url: "/admin/gmail", icon: Mail, superOnly: true },
  { title: "Contacts", url: "/admin/contacts", icon: Phone, perm: "contacts" },
  { title: "Community", url: "/admin/community", icon: Users, perm: "community" },
  { title: "Donations", url: "/admin/donations", icon: HandCoins, perm: "donations" },
  { title: "WhatsApp", url: "/admin/whatsapp", icon: MessageCircle, perm: "whatsapp" },
  { title: "Site Content", url: "/admin/site-content", icon: Settings, perm: "site_content" },
  { title: "Users & Permissions", url: "/admin/users", icon: ShieldCheck, perm: "manage_users" },
  { title: "Audit Log", url: "/admin/audit-log", icon: History, perm: "manage_users" },
  { title: "Cron Runs", url: "/admin/cron", icon: Clock, superOnly: true },
];

export function AppAdminSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { pathname } = useLocation();
  const { can, isSuperAdmin } = useAuth();

  const isActive = (url: string, end?: boolean) =>
    end ? pathname === url : pathname === url || pathname.startsWith(url + "/");

  const visibleNav = ADMIN_NAV.filter((i) => {
    if (i.superOnly) return isSuperAdmin;
    return !i.perm || isSuperAdmin || can(i.perm);
  });

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {visibleNav.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild isActive={isActive(item.url, item.end)}>
                    <NavLink to={item.url} end={item.end} className="flex items-center gap-2">
                      <item.icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Site</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <NavLink to="/" className="flex items-center gap-2">
                    <Home className="h-4 w-4 shrink-0" />
                    {!collapsed && <span>View site</span>}
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
