import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Markdown } from "@/components/Markdown";
import { ChevronDown, ChevronRight, Eye, Trash2, Loader2, FileText } from "lucide-react";

type Campaign = {
  id: string;
  subject: string;
  body_markdown: string;
  article_ids: string[];
  kind: "custom" | "auto_weekly";
  status: string;
  scheduled_at: string | null;
  sent_at: string | null;
  recipient_count: number;
  created_at: string;
};

type LogRow = {
  message_id: string | null;
  recipient_email: string;
  status: string;
  error_message: string | null;
  created_at: string;
};

type Stats = {
  total: number;
  sent: number;
  failed: number;
  suppressed: number;
  pending: number;
  errors: { recipient: string; error: string; at: string }[];
};

const statusBadge = (s: string) => {
  if (s === "sent") return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Sent</Badge>;
  if (s === "sending") return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Sending</Badge>;
  if (s === "failed") return <Badge variant="destructive">Failed</Badge>;
  if (s === "scheduled") return <Badge variant="secondary">Scheduled</Badge>;
  if (s === "canceled") return <Badge variant="outline">Canceled</Badge>;
  return <Badge variant="secondary">{s}</Badge>;
};

export function CampaignHistoryRow({
  campaign,
  onDelete,
}: {
  campaign: Campaign;
  onDelete: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [draftOpen, setDraftOpen] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);

  const loadStats = async () => {
    setLoading(true);
    // Dedup latest status per message_id for this campaign
    const { data, error } = await supabase
      .from("email_send_log")
      .select("message_id, recipient_email, status, error_message, created_at")
      .like("message_id", `campaign-${campaign.id}-%`)
      .order("created_at", { ascending: false })
      .limit(2000);
    setLoading(false);
    if (error) return;
    const rows = (data ?? []) as LogRow[];
    const latest = new Map<string, LogRow>();
    for (const r of rows) {
      const key = r.message_id ?? `${r.recipient_email}-${r.created_at}`;
      if (!latest.has(key)) latest.set(key, r);
    }
    const arr = Array.from(latest.values());
    const s: Stats = {
      total: arr.length,
      sent: arr.filter((r) => r.status === "sent").length,
      failed: arr.filter((r) => ["dlq", "failed", "bounced"].includes(r.status)).length,
      suppressed: arr.filter((r) => r.status === "suppressed").length,
      pending: arr.filter((r) => r.status === "pending").length,
      errors: arr
        .filter((r) => r.error_message)
        .slice(0, 10)
        .map((r) => ({ recipient: r.recipient_email, error: r.error_message!, at: r.created_at })),
    };
    setStats(s);
  };

  useEffect(() => {
    if (open && !stats) loadStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <li className="rounded-sm border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex items-start gap-2 text-start flex-1 min-w-0"
        >
          {open ? <ChevronDown className="h-4 w-4 mt-1 shrink-0" /> : <ChevronRight className="h-4 w-4 mt-1 shrink-0" />}
          <div className="min-w-0">
            <p className="font-serif text-base truncate">{campaign.subject}</p>
            <p className="text-xs text-muted-foreground">
              {campaign.kind === "auto_weekly" ? "Auto weekly" : "Custom"} ·{" "}
              {campaign.sent_at
                ? `Sent ${new Date(campaign.sent_at).toLocaleString()}`
                : new Date(campaign.created_at).toLocaleString()}{" "}
              · {campaign.recipient_count} recipient(s)
            </p>
          </div>
        </button>
        <div className="flex items-center gap-2 shrink-0">
          {statusBadge(campaign.status)}
          <Button variant="outline" size="sm" onClick={() => setDraftOpen(true)}>
            <Eye className="h-4 w-4 me-1" /> Draft
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onDelete(campaign.id)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {open && (
        <div className="border-t bg-muted/20 p-4">
          {loading && (
            <div className="flex items-center text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 me-2 animate-spin" /> Loading delivery stats…
            </div>
          )}
          {!loading && stats && (
            <>
              {stats.total === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No delivery log entries found for this campaign yet.
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-3">
                    <Stat label="Total" value={stats.total} />
                    <Stat label="Sent" value={stats.sent} tone="success" />
                    <Stat label="Failed" value={stats.failed} tone="danger" />
                    <Stat label="Suppressed" value={stats.suppressed} tone="warn" />
                    <Stat label="Pending" value={stats.pending} />
                  </div>
                  {stats.errors.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold mb-1">Recent errors</p>
                      <ul className="text-xs space-y-1">
                        {stats.errors.map((e, i) => (
                          <li key={i} className="border-l-2 border-destructive ps-2">
                            <span className="font-mono">{e.recipient}</span> — {e.error}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
              <div className="mt-3">
                <Button size="sm" variant="ghost" onClick={loadStats}>Refresh</Button>
              </div>
            </>
          )}
        </div>
      )}

      <Dialog open={draftOpen} onOpenChange={setDraftOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-4 w-4" /> {campaign.subject}
            </DialogTitle>
            <DialogDescription>
              {campaign.article_ids.length} article(s) ·{" "}
              {campaign.sent_at ? `Sent ${new Date(campaign.sent_at).toLocaleString()}` : "Not sent"}
            </DialogDescription>
          </DialogHeader>
          <div className="prose prose-sm max-w-none dark:prose-invert">
            {campaign.body_markdown ? (
              <Markdown>{campaign.body_markdown}</Markdown>
            ) : (
              <p className="text-sm text-muted-foreground italic">No intro body — articles only.</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </li>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone?: "success" | "danger" | "warn";
}) {
  const color =
    tone === "success"
      ? "text-green-700"
      : tone === "danger"
        ? "text-destructive"
        : tone === "warn"
          ? "text-amber-700"
          : "text-foreground";
  return (
    <div className="rounded border bg-background p-2">
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className={`text-lg font-semibold ${color}`}>{value}</p>
    </div>
  );
}
