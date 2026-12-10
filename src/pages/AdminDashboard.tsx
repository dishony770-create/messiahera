import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { KpiCard } from "@/components/admin/KpiCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { Mail, Users, Inbox, Eye, PenSquare, Send, BarChart3, MessageCircle } from "lucide-react";

type Stats = {
  totalViews: number;
  subscribersActive: number;
  community: number;
  unreadContacts: number;
};

type Activity = {
  id: string;
  kind: "contact" | "subscriber";
  label: string;
  sub: string;
  at: string;
};

const AdminDashboard = () => {
  const { can } = useAuth();
  const unanswered = useQuery({queryKey:["unanswered-questions"],enabled:can("inbox"),queryFn:async()=>{
    const {count,error}=await supabase.from("questions_log").select("id",{count:"exact",head:true}).eq("status","new").is("deleted_at",null);
    if(error) throw new Error("Could not load unanswered questions."); return count ?? 0;
  }});
  const [stats, setStats] = useState<Stats | null>(null);
  const [activity, setActivity] = useState<Activity[]>([]);

  useEffect(() => {
    (async () => {
      const [views, subs, members, contacts, recentContacts, recentSubs] = await Promise.all([
        supabase.from("article_views").select("views"),
        supabase.from("newsletter_subscribers").select("id, email, subscribed_at").is("unsubscribed_at", null),
        supabase.from("community_members").select("id", { count: "exact", head: true }),
        supabase.from("contact_submissions").select("id", { count: "exact", head: true }),
        supabase
          .from("contact_submissions")
          .select("id, name, subject, created_at")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("newsletter_subscribers")
          .select("id, email, subscribed_at")
          .is("unsubscribed_at", null)
          .order("subscribed_at", { ascending: false })
          .limit(5),
      ]);

      const totalViews = (views.data ?? []).reduce((s, r) => s + Number(r.views ?? 0), 0);
      setStats({
        totalViews,
        subscribersActive: subs.data?.length ?? 0,
        community: members.count ?? 0,
        unreadContacts: contacts.count ?? 0,
      });

      const merged: Activity[] = [
        ...(recentContacts.data ?? []).map((c) => ({
          id: `c-${c.id}`,
          kind: "contact" as const,
          label: c.subject,
          sub: c.name,
          at: c.created_at,
        })),
        ...(recentSubs.data ?? []).map((s) => ({
          id: `s-${s.id}`,
          kind: "subscriber" as const,
          label: "New newsletter subscriber",
          sub: s.email,
          at: s.subscribed_at,
        })),
      ]
        .sort((a, b) => +new Date(b.at) - +new Date(a.at))
        .slice(0, 8);
      setActivity(merged);
    })();
  }, []);

  return (
    <section className="container py-8">
      {can("inbox") && <Card className="mb-6"><CardHeader><CardTitle className="font-serif text-xl">Unanswered questions</CardTitle></CardHeader><CardContent className="flex flex-wrap items-center justify-between gap-4"><p className="text-sm">{unanswered.isPending ? "Loading…" : unanswered.error ? "Could not load unanswered questions." : `${unanswered.data} asks without an answer in the private log.`}</p><Button asChild variant="outline"><Link to="/admin/qa?tab=log&status=new&days=0">Review unanswered questions</Link></Button></CardContent></Card>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Legacy article views" value={(stats?.totalViews ?? 0).toLocaleString()} icon={Eye} accent="gold" />
        <KpiCard label="Newsletter subscribers" value={stats?.subscribersActive ?? 0} icon={Mail} accent="burgundy" />
        <KpiCard label="Community members" value={stats?.community ?? 0} icon={Users} accent="gold" />
        <KpiCard label="Contact submissions" value={stats?.unreadContacts ?? 0} icon={Inbox} accent="burgundy" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-serif text-xl">Recent activity</CardTitle>
          </CardHeader>
          <CardContent>
            {activity.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No recent activity.</p>
            ) : (
              <ul className="divide-y divide-border">
                {activity.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm">
                        <span
                          className={`mr-2 inline-block rounded-sm px-1.5 py-0.5 text-[10px] uppercase tracking-widest ${
                            a.kind === "contact"
                              ? "bg-burgundy/10 text-burgundy"
                              : "bg-[hsl(var(--gold-rich)/0.15)] text-[hsl(var(--gold-deep))]"
                          }`}
                        >
                          {a.kind === "contact" ? "Contact" : "Subscriber"}
                        </span>
                        {a.label}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">{a.sub}</p>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {new Date(a.at).toLocaleDateString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-xl">Quick actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {can("inbox") && (
              <Button asChild className="min-h-12 w-full justify-start gap-2">
                <Link to="/admin/qa">
                  <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" /> Manage Q&A
                </Link>
              </Button>
            )}
            <Button asChild variant="outline" className="w-full justify-start">
              <Link to="/admin/newsletter">
                <Send className="mr-2 h-4 w-4" /> Send newsletter
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <Link to="/admin/articles/new">
                <PenSquare className="mr-2 h-4 w-4" /> New article
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <Link to="/admin/analytics">
                <BarChart3 className="mr-2 h-4 w-4" /> View analytics
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <Link to="/admin/inbox">
                <Inbox className="mr-2 h-4 w-4" /> Open inbox
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default AdminDashboard;
