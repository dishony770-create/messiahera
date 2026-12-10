import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { KpiCard } from '@/components/admin/KpiCard';
import { Eye, Clock, CheckCircle, Users } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

export function SiteTrafficSection() {
  const [params,setParams]=useSearchParams();
  const requested=Number(params.get('days')||7);
  const days=[7,30,90].includes(requested)?requested:7;
  const {data,isPending,error}=useQuery({queryKey:['qualified-analytics',days],queryFn:async()=>{
    const from=new Date();from.setUTCDate(from.getUTCDate()-days+1);
    const date=from.toISOString().slice(0,10);
    const [stats,config,quality]=await Promise.all([
      supabase.from('daily_stats').select('*').gte('date',date).order('date',{ascending:true}).limit(10000),
      supabase.from('analytics_config').select('counting_since').eq('id',1).single(),
      supabase.from('analytics_quality_daily').select('*').gte('date',date),
    ]);
    for(const result of [stats,config,quality]) if(result.error) throw result.error;
    if(stats.data.length===10000) throw new Error('Too many results. Choose a shorter date range.');
    return {rows:stats.data,config:config.data,quality:quality.data};
  }});
  const summary=useMemo(()=>{
    const total={views:0,seconds:0,finished:0,visits:0};
    const pages=new Map<string,{path:string;views:number;seconds:number;finished:number}>();
    const series=new Map<string,{date:string;views:number}>();
    const dimensions:{devices:Record<string,number>;languages:Record<string,number>;referrers:Record<string,number>}={devices:{},languages:{},referrers:{}};
    for(const r of data?.rows??[]) {
      total.views+=r.unique_views;total.seconds+=r.engaged_seconds;total.finished+=r.completions;total.visits+=r.unique_sessions;
      const p=pages.get(r.path)??{path:r.path,views:0,seconds:0,finished:0};p.views+=r.unique_views;p.seconds+=r.engaged_seconds;p.finished+=r.completions;pages.set(r.path,p);
      const day=series.get(r.date)??{date:r.date,views:0};day.views+=r.unique_views;series.set(r.date,day);
      for(const dim of ['devices','languages','referrers'] as const) {
        const values=(r.dimensions as Record<string,Record<string,number>>)?.[dim]??{};
        for(const [k,v] of Object.entries(values)) dimensions[dim][k]=(dimensions[dim][k]??0)+Number(v);
      }
    }
    const quality={bots:0,previews:0,admins:0,duplicates:0};
    for(const r of data?.quality??[]) {quality.bots+=r.bots_filtered;quality.previews+=r.previews_excluded;quality.admins+=r.admins_excluded;quality.duplicates+=r.duplicates_removed;}
    const last=data?.rows.reduce((a,r)=>r.updated_at>a?r.updated_at:a,'');
    return {...total,pages:[...pages.values()].sort((a,b)=>b.views-a.views),series:[...series.values()],dimensions,quality,last};
  },[data]);
  return <section className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><h2 className="font-serif text-2xl">Qualified site traffic</h2><p className="text-sm text-muted-foreground">One view per session and page per 30 minutes, after 5 visible seconds.</p></div>
      <div className="flex gap-1" aria-label="Traffic date range">{[7,30,90].map(d=><Button key={d} size="sm" variant={d===days?'default':'outline'} aria-pressed={d===days} onClick={()=>{const next=new URLSearchParams(params);next.set('days',String(d));setParams(next);}}>{d} days</Button>)}</div>
    </div>
    <div className="rounded-xl border border-border bg-secondary p-4 text-sm leading-7">
      <p>Counting since: {data?.config?new Date(data.config.counting_since).toLocaleString('en-US',{timeZone:'UTC'}):'Loading…'} UTC · Updated nightly at 02:31 UTC.</p>
      <p>Observed requests excluded: {summary.quality.bots} bots · {summary.quality.duplicates} repeat views · {summary.quality.admins} admin requests · {summary.quality.previews} preview requests.</p>
      <p className="text-muted-foreground">Bot filtering is heuristic, not a guarantee. These are collector request counts, not percentages of all traffic. No IP addresses are stored.</p>
      <p className="text-muted-foreground">Last summary: {summary.last?new Date(summary.last).toLocaleString('en-US',{timeZone:'UTC'})+' UTC':'Not yet available'}. Today’s activity may not appear until the next nightly update.</p>
    </div>
    {error?<p role="alert" className="text-destructive">Could not load traffic: {error.message}</p>:isPending?<p role="status">Loading qualified traffic…</p>:<>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Qualified views" value={summary.views.toLocaleString()} icon={Eye}/>
        <KpiCard label="Daily page sessions" value={summary.visits.toLocaleString()} icon={Users}/>
        <KpiCard label="Avg visible time / view" value={`${summary.views?Math.round(summary.seconds/summary.views):0}s`} icon={Clock}/>
        <KpiCard label="90% scroll rate" value={`${summary.views?Math.round(100*summary.finished/summary.views):0}%`} icon={CheckCircle}/>
      </div>
      <p className="text-xs text-muted-foreground">Daily page sessions are summed per page and day, not unique people. Scroll depth indicates reach, not proof of reading.</p>
      {summary.views===0?<Card><CardContent className="py-8 text-center">No qualified traffic has been summarized yet. Legacy numbers remain separate below.</CardContent></Card>:<Card><CardHeader><CardTitle>Qualified views over time</CardTitle></CardHeader><CardContent><div className="h-64"><ResponsiveContainer><AreaChart data={summary.series}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="date"/><YAxis allowDecimals={false}/><Tooltip/><Area dataKey="views" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / .15)"/></AreaChart></ResponsiveContainer></div></CardContent></Card>}
      <Card><CardHeader><CardTitle>Top pages</CardTitle></CardHeader><CardContent className="overflow-x-auto p-0"><table className="w-full text-sm"><thead className="border-b bg-muted"><tr><th className="p-3 text-start">Page</th><th className="p-3 text-end">Qualified views</th><th className="p-3 text-end">Avg visible time</th><th className="p-3 text-end">90% scroll</th></tr></thead><tbody>{summary.pages.length===0?<tr><td colSpan={4} className="p-6 text-center">No data yet.</td></tr>:summary.pages.slice(0,20).map(p=><tr key={p.path} className="border-b"><td className="p-3 break-all">{p.path}</td><td className="p-3 text-end">{p.views}</td><td className="p-3 text-end">{p.views?Math.round(p.seconds/p.views):0}s</td><td className="p-3 text-end">{p.views?Math.round(100*p.finished/p.views):0}%</td></tr>)}</tbody></table></CardContent></Card>
      <div className="grid gap-6 lg:grid-cols-3">{(['devices','languages','referrers'] as const).map(dim=><Card key={dim}><CardHeader><CardTitle className="capitalize">{dim}</CardTitle></CardHeader><CardContent>{Object.entries(summary.dimensions[dim]).length===0?<p className="text-muted-foreground">No data yet.</p>:<ul className="space-y-2">{Object.entries(summary.dimensions[dim]).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([name,n])=><li key={name} className="flex justify-between gap-3"><span className="break-all">{name}</span><span>{n}</span></li>)}</ul>}</CardContent></Card>)}</div>
    </>}
  </section>;
}
