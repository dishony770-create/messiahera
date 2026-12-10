import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ContentInsights } from "@/components/admin/ContentInsights";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { KpiCard } from "@/components/admin/KpiCard";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { Eye, Heart, Share2 } from "lucide-react";
import { SiteTrafficSection } from "@/components/admin/SiteTrafficSection";
import { useAuth } from "@/hooks/use-auth";

type ArticleRow = {
  slug: string;
  title: string;
  views: number;
  likes: number;
};

const LegacyAnalytics = () => {
  const [articles, setArticles] = useState<ArticleRow[]>([]);
  const [shareEvents, setShareEvents] = useState<{ channel: string; created_at: string }[]>([]);
  const [growth, setGrowth] = useState<
    { week: string; subscribers: number; members: number }[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [cms, views, likes, shares, subs, members] = await Promise.all([
        supabase.from("cms_articles").select("slug, title, status").eq("status", "published"),
        supabase.from("article_views").select("article_id, views"),
        supabase.from("article_likes").select("article_id, likes"),
        supabase
          .from("share_events")
          .select("channel, created_at")
          .order("created_at", { ascending: false })
          .limit(1000),
        supabase
          .from("newsletter_subscribers")
          .select("subscribed_at")
          .is("unsubscribed_at", null),
        supabase.from("community_members").select("created_at"),
      ]);

      const viewMap: Record<string, number> = {};
      for (const v of views.data ?? []) viewMap[v.article_id as string] = Number(v.views);
      const likeMap: Record<string, number> = {};
      for (const l of likes.data ?? []) likeMap[l.article_id as string] = Number(l.likes);

      const rows: ArticleRow[] = (cms.data ?? []).map((a) => ({
        slug: a.slug,
        title: a.title,
        views: viewMap[a.slug] ?? 0,
        likes: likeMap[a.slug] ?? 0,
      }));
      rows.sort((a, b) => b.views - a.views);
      setArticles(rows);

      setShareEvents(shares.data ?? []);

      // Compute weekly growth for last 12 weeks
      const now = new Date();
      const weeks: { key: string; label: string; start: number; end: number }[] = [];
      for (let i = 11; i >= 0; i--) {
        const end = new Date(now);
        end.setDate(now.getDate() - i * 7);
        const start = new Date(end);
        start.setDate(end.getDate() - 7);
        weeks.push({
          key: end.toISOString().slice(0, 10),
          label: `${start.getMonth() + 1}/${start.getDate()}`,
          start: +start,
          end: +end,
        });
      }
      const subTimes = (subs.data ?? []).map((s) => +new Date(s.subscribed_at));
      const memTimes = (members.data ?? []).map((m) => +new Date(m.created_at));
      setGrowth(
        weeks.map((w) => ({
          week: w.label,
          subscribers: subTimes.filter((t) => t >= w.start && t < w.end).length,
          members: memTimes.filter((t) => t >= w.start && t < w.end).length,
        })),
      );

      setLoading(false);
    })();
  }, []);

  const totals = useMemo(() => {
    const totalViews = articles.reduce((s, a) => s + a.views, 0);
    const totalLikes = articles.reduce((s, a) => s + a.likes, 0);
    const avgLikes = articles.length ? Math.round((totalLikes / articles.length) * 10) / 10 : 0;
    const zeroViewPct = articles.length
      ? Math.round((articles.filter((a) => a.views === 0).length / articles.length) * 100)
      : 0;
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const sharesWeek = shareEvents.filter((s) => +new Date(s.created_at) >= sevenDaysAgo).length;
    return { totalViews, totalLikes, avgLikes, zeroViewPct, sharesWeek };
  }, [articles, shareEvents]);

  const shareChannelData = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of shareEvents) map[s.channel] = (map[s.channel] ?? 0) + 1;
    return Object.entries(map)
      .map(([channel, value]) => ({ channel, value }))
      .sort((a, b) => b.value - a.value);
  }, [shareEvents]);

  return (
    <section className="container py-8">
      <SiteTrafficSection />

      <div className="mt-10 mb-4">
        <h2 className="font-serif text-2xl">Content engagement</h2>
        <p className="text-xs text-muted-foreground">
          Legacy article views (old counting method), likes, subscriber and community growth, and share channels.
        </p>
      </div>


      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Legacy article views" value={totals.totalViews.toLocaleString()} icon={Eye} accent="gold" />
        <KpiCard label="Article likes" value={totals.totalLikes.toLocaleString()} icon={Heart} accent="burgundy" />
        <KpiCard label="Avg likes / article" value={totals.avgLikes} icon={Heart} />
        <KpiCard label="Shares last 7 days" value={totals.sharesWeek} icon={Share2} accent="gold" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-xl">Community & subscriber growth</CardTitle>
            <p className="text-xs text-muted-foreground">New signups per week, last 12 weeks</p>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer>
                <LineChart data={growth}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="week" fontSize={11} stroke="hsl(var(--muted-foreground))" />
                  <YAxis fontSize={11} stroke="hsl(var(--muted-foreground))" allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" dataKey="subscribers" stroke="hsl(var(--gold-deep))" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="members" stroke="hsl(var(--burgundy-rich))" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-xl">Share channels</CardTitle>
            <p className="text-xs text-muted-foreground">
              How people are sharing your content (all-time, max 1000)
            </p>
          </CardHeader>
          <CardContent>
            {shareChannelData.length === 0 ? (
              <p className="py-12 text-center text-sm text-muted-foreground">No share events yet.</p>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer>
                  <BarChart data={shareChannelData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="channel" fontSize={11} stroke="hsl(var(--muted-foreground))" />
                    <YAxis fontSize={11} stroke="hsl(var(--muted-foreground))" allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        background: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        fontSize: 12,
                      }}
                    />
                    <Bar dataKey="value" fill="hsl(var(--gold-deep))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="font-serif text-xl">Top articles</CardTitle>
            <p className="text-xs text-muted-foreground">
              {articles.length} published · {totals.zeroViewPct}% with zero legacy views
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/admin/articles">Manage articles</Link>
          </Button>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full font-sans text-sm">
            <thead className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-widest text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Article</th>
                <th className="px-4 py-3 text-right">Legacy views</th>
                <th className="px-4 py-3 text-right">Likes</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                    Loading…
                  </td>
                </tr>
              )}
              {!loading && articles.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                    No published articles yet.
                  </td>
                </tr>
              )}
              {articles.slice(0, 25).map((a) => (
                <tr key={a.slug} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">
                    <Link to={`/articles/${a.slug}`} className="font-serif hover:text-accent">
                      {a.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{a.views.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{a.likes.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/articles/${a.slug}`}
                      className="text-xs uppercase tracking-widest text-accent hover:underline"
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </section>
  );
};

const AdminAnalytics = () => {
  const { can } = useAuth();
  const [params,setParams]=useSearchParams();
  const insights=params.get("tab")==="insights";
  return <><div className="mx-auto flex max-w-6xl flex-wrap gap-2 px-4 pt-6" role="group" aria-label="Analytics sections">{[{key:"traffic",label:"Traffic & legacy"},{key:"insights",label:"Content insights"}].map(t=><Button key={t.key} variant={insights===(t.key==="insights")?"default":"outline"} onClick={()=>setParams(p=>{const next=new URLSearchParams(p);next.set("tab",t.key);return next;})}>{t.label}</Button>)}{can("views") && <Button asChild variant="outline"><Link to="/admin/views">Legacy article views</Link></Button>}</div>{insights?<ContentInsights/>:<LegacyAnalytics/>}</>;
};

export default AdminAnalytics;
