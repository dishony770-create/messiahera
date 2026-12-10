import { Link, useLocation } from "react-router-dom";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/ui/sidebar";
import { Home } from "lucide-react";
import { SheetTitle } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import { adminNavActive, visibleAdminGroups } from "@/lib/admin-navigation";

export function AppAdminSidebar() {
  const { state, isMobile, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed" && !isMobile;
  const { pathname, search } = useLocation();
  const { can, isSuperAdmin } = useAuth();
  const groups = visibleAdminGroups(can, isSuperAdmin);

  return (
    <Sidebar collapsible="icon">
      <SidebarContent role="navigation" aria-label="Admin navigation">
        {isMobile && <SheetTitle className="sr-only">Admin navigation</SheetTitle>}
        {groups.map(group => (
          <SidebarGroup key={group.title}>
            <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map(item => {
                  const active = adminNavActive(item, pathname, search);
                  return <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
                      <Link to={item.url} onClick={() => isMobile && setOpenMobile(false)} aria-label={item.title} aria-current={active ? "page" : undefined} className="flex items-center gap-2">
                        <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {!collapsed && <span>{item.title}</span>}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>;
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
        <SidebarGroup>
          <SidebarGroupLabel>Site</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="View site">
                  <Link to="/" onClick={() => isMobile && setOpenMobile(false)} aria-label="View site" className="flex items-center gap-2">
                    <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {!collapsed && <span>View site</span>}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
