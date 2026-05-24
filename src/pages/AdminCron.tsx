import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "@/hooks/use-toast";
import { RefreshCw } from "lucide-react";

type Run = {
  jobid: number;
  jobname: string;
  schedule: string;
  status: string;
  return_message: string | null;
  start_time: string;
  end_time: string | null;
  duration_ms: number | null;
};

const JOB_LABELS: Record<string, string> = {
  "process-scheduled-newsletters-5min": "Scheduled newsletters (every 5 min)",
  "send-weekly-newsletter-sun-10am-et": "Weekly digest (Sun 10am ET)",
  "process-email-queue": "Email queue (every 5 sec)",
};

const AdminCron = () => {
  const navigate = useNavigate();
  const { user, isSuperAdmin, loading } = useAuth();
  const [runs, setRuns] = useState<Run[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) navigate("/auth");
    else if (!isSuperAdmin) navigate("/admin");
  }, [loading, user, isSuperAdmin, navigate]);

  const load = async () => {
    setBusy(true);
    const { data, error } = await supabase.rpc("get_cron_job_runs", { _limit: 100 });
    setBusy(false);
    if (error) {
      toast({ title: "Failed to load runs", description: error.message, variant: "destructive" });
      return;
    }
    setRuns((data as Run[]) ?? []);
  };

  useEffect(() => {
    if (isSuperAdmin) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuperAdmin]);

  const grouped = useMemo(() => {
    const map = new Map<string, Run[]>();
    for (const r of runs) {
      const arr = map.get(r.jobname) ?? [];
      arr.push(r);
      map.set(r.jobname, arr);
    }
    return Array.from(map.entries());
  }, [runs]);

  const statusBadge = (s: string) => {
    const lower = s.toLowerCase();
    if (lower === "succeeded")
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Succeeded</Badge>;
    if (lower === "failed")
      return <Badge variant="destructive">Failed</Badge>;
    return <Badge variant="secondary">{s}</Badge>;
  };

  if (loading || !isSuperAdmin) return null;

  return (
    <div className="space-y-6">
      <Seo title="Cron Runs | Admin" description="Recent cron job runs" />
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Cron Runs</h1>
          <p className="text-sm text-muted-foreground">
            Latest runs of scheduled jobs — status, return message and duration.
          </p>
        </div>
        <Button onClick={load} disabled={busy} variant="outline" size="sm">
          <RefreshCw className={`h-4 w-4 me-2 ${busy ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {grouped.length === 0 && !busy && (
        <p className="text-sm text-muted-foreground">No runs found.</p>
      )}

      {grouped.map(([jobname, jobRuns]) => {
        const succ = jobRuns.filter((r) => r.status.toLowerCase() === "succeeded").length;
        const fail = jobRuns.filter((r) => r.status.toLowerCase() === "failed").length;
        const avg =
          jobRuns.filter((r) => r.duration_ms != null).reduce((a, r) => a + (r.duration_ms ?? 0), 0) /
          Math.max(1, jobRuns.filter((r) => r.duration_ms != null).length);
        return (
          <div key={jobname} className="rounded-lg border bg-card">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b p-4">
              <div>
                <h2 className="font-semibold">{JOB_LABELS[jobname] ?? jobname}</h2>
                <p className="text-xs text-muted-foreground font-mono">
                  {jobname} · schedule: {jobRuns[0]?.schedule}
                </p>
              </div>
              <div className="flex gap-3 text-sm">
                <span className="text-green-700">{succ} ok</span>
                <span className="text-destructive">{fail} failed</span>
                <span className="text-muted-foreground">avg {Math.round(avg)} ms</span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr className="text-start">
                    <th className="p-3 text-start font-medium">Started</th>
                    <th className="p-3 text-start font-medium">Status</th>
                    <th className="p-3 text-start font-medium">Duration</th>
                    <th className="p-3 text-start font-medium">Message</th>
                  </tr>
                </thead>
                <tbody>
                  {jobRuns.slice(0, 25).map((r, i) => (
                    <tr key={`${r.jobid}-${r.start_time}-${i}`} className="border-t">
                      <td className="p-3 whitespace-nowrap">
                        {new Date(r.start_time).toLocaleString()}
                      </td>
                      <td className="p-3">{statusBadge(r.status)}</td>
                      <td className="p-3 whitespace-nowrap text-muted-foreground">
                        {r.duration_ms != null ? `${Math.round(r.duration_ms)} ms` : "—"}
                      </td>
                      <td className="p-3 text-muted-foreground max-w-md truncate" title={r.return_message ?? ""}>
                        {r.return_message ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default AdminCron;
