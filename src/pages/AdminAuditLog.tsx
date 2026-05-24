import { useEffect, useState, useMemo, Fragment } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "@/hooks/use-toast";
import { RefreshCw, ChevronDown, ChevronRight } from "lucide-react";

type LogEntry = {
  id: string;
  actor_id: string | null;
  actor_email: string | null;
  action: "create" | "update" | "delete" | string;
  entity_type: string;
  entity_id: string | null;
  entity_label: string | null;
  changes: Record<string, { old: unknown; new: unknown }> | Record<string, unknown>;
  created_at: string;
};

const ENTITY_LABELS: Record<string, string> = {
  cms_article: "Article",
  newsletter_campaign: "Campaign",
};

const actionBadge = (a: string) => {
  if (a === "create") return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Create</Badge>;
  if (a === "update") return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Update</Badge>;
  if (a === "delete") return <Badge variant="destructive">Delete</Badge>;
  return <Badge variant="secondary">{a}</Badge>;
};

const truncate = (s: string, n = 120) => (s.length > n ? s.slice(0, n) + "…" : s);

const AdminAuditLog = () => {
  const navigate = useNavigate();
  const { user, isSuperAdmin, can, loading } = useAuth();
  const allowed = isSuperAdmin || can("manage_users");

  const [rows, setRows] = useState<LogEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [entityFilter, setEntityFilter] = useState<string>("all");
  const [actionFilter, setActionFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (loading) return;
    if (!user) navigate("/auth");
    else if (!allowed) navigate("/admin");
  }, [loading, user, allowed, navigate]);

  const load = async () => {
    setBusy(true);
    const { data, error } = await supabase
      .from("admin_audit_log")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(300);
    setBusy(false);
    if (error) {
      toast({ title: "Failed to load audit log", description: error.message, variant: "destructive" });
      return;
    }
    setRows((data as LogEntry[]) ?? []);
  };

  useEffect(() => {
    if (allowed) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allowed]);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (entityFilter !== "all" && r.entity_type !== entityFilter) return false;
      if (actionFilter !== "all" && r.action !== actionFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        const hay = `${r.actor_email ?? ""} ${r.entity_label ?? ""} ${r.entity_id ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, entityFilter, actionFilter, search]);

  if (loading || !allowed) return null;

  return (
    <div className="space-y-6">
      <Seo title="Audit Log | Admin" description="Admin actions audit log" />
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">Audit Log</h1>
          <p className="text-sm text-muted-foreground">
            Who changed what and when — articles and newsletter campaigns.
          </p>
        </div>
        <Button onClick={load} disabled={busy} variant="outline" size="sm">
          <RefreshCw className={`h-4 w-4 me-2 ${busy ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <Select value={entityFilter} onValueChange={setEntityFilter}>
          <SelectTrigger className="w-48"><SelectValue placeholder="Entity" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All entities</SelectItem>
            <SelectItem value="cms_article">Articles</SelectItem>
            <SelectItem value="newsletter_campaign">Campaigns</SelectItem>
          </SelectContent>
        </Select>
        <Select value={actionFilter} onValueChange={setActionFilter}>
          <SelectTrigger className="w-48"><SelectValue placeholder="Action" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All actions</SelectItem>
            <SelectItem value="create">Create</SelectItem>
            <SelectItem value="update">Update</SelectItem>
            <SelectItem value="delete">Delete</SelectItem>
          </SelectContent>
        </Select>
        <Input
          placeholder="Search actor, title or id…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-64"
        />
        <div className="text-sm text-muted-foreground self-center">
          {filtered.length} of {rows.length} entries
        </div>
      </div>

      <div className="rounded-lg border bg-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="p-3 w-8" />
              <th className="p-3 text-start font-medium">When</th>
              <th className="p-3 text-start font-medium">Actor</th>
              <th className="p-3 text-start font-medium">Action</th>
              <th className="p-3 text-start font-medium">Entity</th>
              <th className="p-3 text-start font-medium">Item</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => {
              const isOpen = !!expanded[r.id];
              const changedKeys =
                r.action === "update"
                  ? Object.keys(r.changes ?? {})
                  : [];
              return (
                <Fragment key={r.id}>
                  <tr className="border-t hover:bg-muted/30">
                    <td className="p-3">
                      <button
                        onClick={() => setExpanded((p) => ({ ...p, [r.id]: !isOpen }))}
                        className="text-muted-foreground"
                        aria-label="Toggle details"
                      >
                        {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                      </button>
                    </td>
                    <td className="p-3 whitespace-nowrap">{new Date(r.created_at).toLocaleString()}</td>
                    <td className="p-3">{r.actor_email ?? <span className="text-muted-foreground">—</span>}</td>
                    <td className="p-3">{actionBadge(r.action)}</td>
                    <td className="p-3">{ENTITY_LABELS[r.entity_type] ?? r.entity_type}</td>
                    <td className="p-3">
                      <div className="font-medium">{r.entity_label ?? "—"}</div>
                      {r.action === "update" && changedKeys.length > 0 && (
                        <div className="text-xs text-muted-foreground">
                          changed: {changedKeys.slice(0, 6).join(", ")}
                          {changedKeys.length > 6 ? ` +${changedKeys.length - 6}` : ""}
                        </div>
                      )}
                      {r.entity_type === "cms_article" && r.entity_id && r.action !== "delete" && (
                        <Link to={`/admin/articles/${r.entity_id}/edit`} className="text-xs text-primary hover:underline">
                          Open article →
                        </Link>
                      )}
                    </td>
                  </tr>
                  {isOpen && (
                    <tr key={r.id + "-d"} className="border-t bg-muted/20">
                      <td />
                      <td colSpan={5} className="p-3">
                        <pre className="text-xs whitespace-pre-wrap break-words max-h-96 overflow-auto bg-background border rounded p-3">
                          {truncate(JSON.stringify(r.changes ?? {}, null, 2), 8000)}
                        </pre>
                      </td>
                    </tr>
                  )}
                </>
              );
            })}
            {filtered.length === 0 && !busy && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-muted-foreground">
                  No entries.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminAuditLog;
