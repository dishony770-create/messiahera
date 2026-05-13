import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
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

type Donation = {
  id: string;
  donor_email: string | null;
  donor_name: string | null;
  amount: number;
  currency: string;
  mode: "one_time" | "monthly";
  status: string;
  environment: "sandbox" | "live";
  created_at: string;
};

const formatAmount = (amount: number, currency: string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(amount);

const AdminDonations = () => {
  const navigate = useNavigate();
  const { user, isAdmin, emailVerified, loading } = useAuth();
  const [rows, setRows] = useState<Donation[]>([]);
  const [envFilter, setEnvFilter] = useState<"all" | "sandbox" | "live">("all");
  const [modeFilter, setModeFilter] = useState<"all" | "one_time" | "monthly">("all");
  const [fetching, setFetching] = useState(false);

  const load = async () => {
    setFetching(true);
    const { data, error } = await supabase
      .from("donations")
      .select("id, donor_email, donor_name, amount, currency, mode, status, environment, created_at")
      .order("created_at", { ascending: false })
      .limit(500);
    setFetching(false);
    if (error) {
      toast({ title: "Failed to load donations", description: error.message, variant: "destructive" });
      return;
    }
    setRows((data ?? []) as Donation[]);
  };

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate("/auth");
      return;
    }
    if (isAdmin) load();
  }, [loading, user, isAdmin, navigate]);

  const filtered = useMemo(
    () =>
      rows.filter(
        (r) =>
          (envFilter === "all" || r.environment === envFilter) &&
          (modeFilter === "all" || r.mode === modeFilter),
      ),
    [rows, envFilter, modeFilter],
  );

  const stats = useMemo(() => {
    const succeeded = filtered.filter((r) => r.status === "succeeded");
    const totalsByCurrency: Record<string, number> = {};
    for (const r of succeeded) totalsByCurrency[r.currency] = (totalsByCurrency[r.currency] ?? 0) + Number(r.amount);
    const uniqueDonors = new Set(succeeded.map((r) => r.donor_email ?? r.id)).size;
    const monthAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const thisMonth = succeeded.filter((r) => new Date(r.created_at).getTime() >= monthAgo).length;
    return { totalsByCurrency, uniqueDonors, count: succeeded.length, thisMonth };
  }, [filtered]);

  const exportCsv = () => {
    const header = ["created_at", "donor_email", "donor_name", "amount", "currency", "mode", "status", "environment"];
    const lines = [header.join(",")];
    for (const r of filtered) {
      lines.push(
        [
          r.created_at,
          r.donor_email ?? "",
          (r.donor_name ?? "").replace(/,/g, " "),
          r.amount,
          r.currency,
          r.mode,
          r.status,
          r.environment,
        ]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(","),
      );
    }
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `donations-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <Layout>
        <section className="container py-32 text-center font-sans text-sm text-muted-foreground">Loading…</section>
      </Layout>
    );
  }

  if (!user) return null;

  if (!isAdmin) {
    return (
      <Layout>
        <Seo title="Admin — Donations" description="Donations dashboard" noindex />
        <section className="container py-24 text-center">
          <h1 className="font-serif text-4xl">Access denied</h1>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      <Seo title="Admin — Donations" description="Donations dashboard" noindex />
      <section className="container py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-accent">Admin</p>
            <h1 className="mt-2 font-serif text-4xl md:text-5xl">Donations</h1>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline">
              <Link to="/admin">Article views</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/admin/contacts">Contacts</Link>
            </Button>
            <Button onClick={exportCsv} variant="outline">
              Export CSV
            </Button>
            <Button onClick={load} disabled={fetching}>
              {fetching ? "Refreshing…" : "Refresh"}
            </Button>
          </div>
        </div>

        {/* Stat cards */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-border bg-card p-5">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Total donations</p>
            <p className="mt-2 font-serif text-3xl">{stats.count}</p>
          </div>
          <div className="rounded-lg border border-border bg-card p-5">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Unique donors</p>
            <p className="mt-2 font-serif text-3xl">{stats.uniqueDonors}</p>
          </div>
          <div className="rounded-lg border border-border bg-card p-5">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Last 30 days</p>
            <p className="mt-2 font-serif text-3xl">{stats.thisMonth}</p>
          </div>
          <div className="rounded-lg border border-border bg-card p-5">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Totals raised</p>
            <div className="mt-2 space-y-1 font-serif text-xl">
              {Object.entries(stats.totalsByCurrency).length === 0 && (
                <p className="text-muted-foreground">—</p>
              )}
              {Object.entries(stats.totalsByCurrency).map(([cur, total]) => (
                <p key={cur}>{formatAmount(total, cur)}</p>
              ))}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Select value={envFilter} onValueChange={(v) => setEnvFilter(v as typeof envFilter)}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All environments</SelectItem>
              <SelectItem value="sandbox">Test</SelectItem>
              <SelectItem value="live">Live</SelectItem>
            </SelectContent>
          </Select>
          <Select value={modeFilter} onValueChange={(v) => setModeFilter(v as typeof modeFilter)}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              <SelectItem value="one_time">One-time</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
            </SelectContent>
          </Select>
          <span className="font-sans text-xs text-muted-foreground">
            Showing {filtered.length} of {rows.length}
          </span>
        </div>

        {/* Table */}
        <div className="mt-6 overflow-x-auto rounded-md border border-border">
          <table className="w-full font-sans text-sm">
            <thead className="bg-muted text-left text-xs uppercase tracking-widest text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Donor</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Env</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="border-t border-border align-middle">
                  <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                    {new Date(r.created_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{r.donor_name || "—"}</p>
                    <p className="text-xs text-muted-foreground">{r.donor_email || "—"}</p>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatAmount(Number(r.amount), r.currency)}</td>
                  <td className="px-4 py-3">{r.mode === "monthly" ? "Monthly" : "One-time"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        r.status === "succeeded"
                          ? "rounded-full bg-green-500/15 px-2 py-0.5 text-xs text-green-600"
                          : r.status === "failed"
                            ? "rounded-full bg-red-500/15 px-2 py-0.5 text-xs text-red-600"
                            : "rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                      }
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs uppercase text-muted-foreground">{r.environment}</td>
                </tr>
              ))}
              {filtered.length === 0 && !fetching && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                    No donations yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </Layout>
  );
};

export default AdminDonations;
