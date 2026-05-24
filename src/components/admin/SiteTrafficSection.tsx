import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { KpiCard } from "@/components/admin/KpiCard";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Eye, Users, Clock, MousePointerClick } from "lucide-react";

type PV = {
  path: string;
  referrer_host: string | null;
  session_id: string;
  device: string | null;
  timezone: string | null;
  language: string | null;
  created_at: string;
};

const RANGES = [
  { label: "24h", days: 1 },
  { label: "7d", days: 7 },
  { label: "30d", days: 30 },
  { label: "90d", days: 90 },
];

const PIE_COLORS = [
  "hsl(var(--gold-deep))",
  "hsl(var(--burgundy-rich))",
  "hsl(var(--primary))",
  "hsl(var(--accent))",
  "hsl(var(--muted-foreground))",
];

function fmtDuration(seconds: number) {
  if (!isFinite(seconds) || seconds <= 0) return "0s";
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  if (m === 0) return `${s}s`;
  return `${m}m ${s}s`;
}

export function SiteTrafficSection() {
  const [days, setDays] = useState(7);
  const [rows, setRows] = useState<PV[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
      const { data, error } = await supabase
        .from("page_views")
        .select("path, referrer_host, session_id, device, timezone, language, created_at")
        .gte("created_at", since)
        .order("created_at", { ascending: false })
        .limit(50000);
      if (!cancelled) {
        if (error) console.error(error);
        setRows((data ?? []) as PV[]);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [days]);

  const stats = useMemo(() => {
    const sessions = new Map<string, { first: number; last: number; count: number }>();
    for (const r of rows) {
      const t = +new Date(r.created_at);
      const s = sessions.get(r.session_id);
      if (!s) sessions.set(r.session_id, { first: t, last: t, count: 1 });
      else {
        if (t < s.first) s.first = t;
        if (t > s.last) s.last = t;
        s.count++;
      }
    }
    const sessionArr = Array.from(sessions.values());
    const totalDurationSec =
      sessionArr.reduce((acc, s) => acc + (s.last - s.first), 0) / 1000;
    const engagedSessions = sessionArr.filter((s) => s.count > 1 || s.last - s.first > 10_000);
    const bounceCount = sessionArr.filter((s) => s.count === 1 && s.last - s.first < 10_000).length;

    return {
      pageviews: rows.length,
      sessions: sessions.size,
      uniqueVisitors: sessions.size, // session ~ visitor for our purposes
      avgPerSession: sessions.size ? rows.length / sessions.size : 0,
      avgDuration: engagedSessions.length ? totalDurationSec / engagedSessions.length : 0,
      bounceRate: sessions.size ? (bounceCount / sessions.size) * 100 : 0,
    };
  }, [rows]);

  const series = useMemo(() => {
    const buckets = new Map<string, { date: string; pageviews: number; sessions: Set<string> }>();
    // hourly for 24h, daily otherwise
    const hourly = days <= 1;
    for (const r of rows) {
      const d = new Date(r.created_at);
      const key = hourly
        ? `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:00`
        : `${d.getMonth() + 1}/${d.getDate()}`;
      const b = buckets.get(key) ?? { date: key, pageviews: 0, sessions: new Set<string>() };
      b.pageviews++;
      b.sessions.add(r.session_id);
      buckets.set(key, b);
    }
    return Array.from(buckets.values())
      .map((b) => ({ date: b.date, pageviews: b.pageviews, visitors: b.sessions.size }))
      .reverse();
  }, [rows, days]);

  const topPages = useMemo(() => {
    const m = new Map<string, { views: number; visitors: Set<string> }>();
    for (const r of rows) {
      const e = m.get(r.path) ?? { views: 0, visitors: new Set() };
      e.views++;
      e.visitors.add(r.session_id);
      m.set(r.path, e);
    }
    return Array.from(m.entries())
      .map(([path, v]) => ({ path, views: v.views, visitors: v.visitors.size }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 15);
  }, [rows]);

  const topReferrers = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of rows) {
      const key = r.referrer_host || "Direct / Bookmark";
      m.set(key, (m.get(key) ?? 0) + 1);
    }
    return Array.from(m.entries())
      .map(([source, value]) => ({ source, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 12);
  }, [rows]);

  const devices = useMemo(() => {
    const m: Record<string, number> = { mobile: 0, desktop: 0, tablet: 0 };
    for (const r of rows) {
      const k = (r.device ?? "desktop") as keyof typeof m;
      m[k] = (m[k] ?? 0) + 1;
    }
    return Object.entries(m)
      .filter(([, v]) => v > 0)
      .map(([name, value]) => ({ name, value }));
  }, [rows]);

  const regions = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of rows) {
      const k = r.timezone || "Unknown";
      m.set(k, (m.get(k) ?? 0) + 1);
    }
    return Array.from(m.entries())
      .map(([region, value]) => ({ region, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);
  }, [rows]);

  const languages = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of rows) {
      const k = (r.language || "unknown").split("-")[0];
      m.set(k, (m.get(k) ?? 0) + 1);
    }
    return Array.from(m.entries())
      .map(([lang, value]) => ({ lang, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [rows]);

  return (
    <section className="mt-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl">Site traffic</h2>
          <p className="text-xs text-muted-foreground">
            First-party analytics — visits, sessions, sources, devices and regions. Admin traffic excluded.
          </p>
        </div>
        <div className="flex gap-1 rounded-md border bg-card p-1">
          {RANGES.map((r) => (
            <Button
              key={r.days}
              size="sm"
              variant={days === r.days ? "default" : "ghost"}
              onClick={() => setDays(r.days)}
            >
              {r.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Unique visitors" value={stats.uniqueVisitors.toLocaleString()} icon={Users} accent="gold" />
        <KpiCard label="Pageviews" value={stats.pageviews.toLocaleString()} icon={Eye} accent="burgundy" />
        <KpiCard label="Avg time on site" value={fmtDuration(stats.avgDuration)} icon={Clock} />
        <KpiCard
          label="Bounce rate"
          value={`${Math.round(stats.bounceRate)}%`}
          icon={MousePointerClick}
          accent="gold"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-xl">Traffic over time</CardTitle>
          <p className="text-xs text-muted-foreground">
            Visitors and pageviews per {days <= 1 ? "hour" : "day"}
          </p>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="py-12 text-center text-sm text-muted-foreground">Loading…</p>
          ) : series.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              No data yet — analytics collection started just now. Visit the site as a non-admin to populate.
            </p>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer>
                <AreaChart data={series}>
                  <defs>
                    <linearGradient id="visits" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--gold-deep))" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="hsl(var(--gold-deep))" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="views" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--burgundy-rich))" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="hsl(var(--burgundy-rich))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" fontSize={11} stroke="hsl(var(--muted-foreground))" />
                  <YAxis fontSize={11} stroke="hsl(var(--muted-foreground))" allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Area type="monotone" dataKey="visitors" stroke="hsl(var(--gold-deep))" fill="url(#visits)" strokeWidth={2} />
                  <Area type="monotone" dataKey="pageviews" stroke="hsl(var(--burgundy-rich))" fill="url(#views)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-xl">Top pages</CardTitle>
            <p className="text-xs text-muted-foreground">Most viewed pages in this period</p>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="p-3 text-start">Path</th>
                  <th className="p-3 text-end">Views</th>
                  <th className="p-3 text-end">Visitors</th>
                </tr>
              </thead>
              <tbody>
                {topPages.length === 0 && (
                  <tr><td colSpan={3} className="p-6 text-center text-muted-foreground">No data</td></tr>
                )}
                {topPages.map((p) => (
                  <tr key={p.path} className="border-b last:border-0">
                    <td className="p-3 font-mono text-xs truncate max-w-xs" title={p.path}>{p.path}</td>
                    <td className="p-3 text-end tabular-nums">{p.views}</td>
                    <td className="p-3 text-end tabular-nums">{p.visitors}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-xl">Traffic sources</CardTitle>
            <p className="text-xs text-muted-foreground">Where visitors came from</p>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="p-3 text-start">Source</th>
                  <th className="p-3 text-end">Visits</th>
                  <th className="p-3 text-end">%</th>
                </tr>
              </thead>
              <tbody>
                {topReferrers.length === 0 && (
                  <tr><td colSpan={3} className="p-6 text-center text-muted-foreground">No data</td></tr>
                )}
                {topReferrers.map((r) => (
                  <tr key={r.source} className="border-b last:border-0">
                    <td className="p-3 truncate max-w-xs" title={r.source}>{r.source}</td>
                    <td className="p-3 text-end tabular-nums">{r.value}</td>
                    <td className="p-3 text-end tabular-nums text-muted-foreground">
                      {Math.round((r.value / Math.max(1, stats.pageviews)) * 100)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-lg">Devices</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-56">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={devices}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={2}
                  >
                    {devices.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-lg">Regions (timezone)</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <tbody>
                {regions.length === 0 && (
                  <tr><td className="p-6 text-center text-muted-foreground">No data</td></tr>
                )}
                {regions.map((r) => (
                  <tr key={r.region} className="border-b last:border-0">
                    <td className="p-3 truncate max-w-[200px]" title={r.region}>{r.region}</td>
                    <td className="p-3 text-end tabular-nums">{r.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-lg">Languages</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <tbody>
                {languages.length === 0 && (
                  <tr><td className="p-6 text-center text-muted-foreground">No data</td></tr>
                )}
                {languages.map((l) => (
                  <tr key={l.lang} className="border-b last:border-0">
                    <td className="p-3 uppercase">{l.lang}</td>
                    <td className="p-3 text-end tabular-nums">{l.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
