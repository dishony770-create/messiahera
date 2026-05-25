import { useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Seo } from "@/components/Seo";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { AppAdminSidebar, ADMIN_NAV } from "./AppAdminSidebar";
import { Loader2 } from "lucide-react";

const AdminLayout = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, isAdmin, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!user) navigate("/auth");
  }, [loading, user, navigate]);

  const current =
    ADMIN_NAV.find((i) => i.url !== "/admin" && pathname.startsWith(i.url)) ??
    ADMIN_NAV.find((i) => i.url === pathname) ??
    ADMIN_NAV[0];

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  if (!user) return null;

  if (!isAdmin) {
    return (
      <div className="container py-24 text-center">
        <Seo title="Admin" description="Admin" noindex />
        <h1 className="font-serif text-4xl">Access denied</h1>
        <p className="mt-4 font-sans text-muted-foreground">
          Your account does not have admin privileges.
        </p>
        <Button onClick={signOut} variant="outline" className="mt-6">
          Sign out
        </Button>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <Seo title={`Admin — ${current.title}`} description="Admin" noindex />
      <div className="flex min-h-screen w-full bg-background">
        <AppAdminSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b border-border bg-background/80 px-3 backdrop-blur sm:gap-3 sm:px-4">
            <SidebarTrigger />
            <div className="min-w-0 flex-1">
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
                Admin
              </p>
              <h1 className="truncate font-serif text-sm leading-none sm:text-base">{current.title}</h1>
            </div>
            <Button variant="ghost" size="sm" onClick={signOut} className="shrink-0 px-2 sm:px-3">
              Sign out
            </Button>
          </header>
          <main className="min-w-0 flex-1 overflow-x-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AdminLayout;
