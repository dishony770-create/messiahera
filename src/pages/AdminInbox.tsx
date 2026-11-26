import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Loader2, Mail, UserCheck, Download, Search } from "lucide-react";
import { toast } from "sonner";
import { submissionRef } from "@/lib/contact-ref";

type ContactRow = {
  kind: "contact";
  id: string;
  created_at: string;
  name: string;
  email: string;
  subject: string;
  message: string;
};

type MemberRow = {
  kind: "noahide";
  id: string;
  created_at: string;
  name: string;
  email: string;
  father_name: string;
  country: string | null;
  city: string | null;
  phone: string | null;
  certificate_number: string;
};

type Item = ContactRow | MemberRow;
type Filter = "all" | "contact" | "noahide";

const AdminInbox = () => {
  const navigate = useNavigate();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<Item[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate("/auth");
      return;
    }
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    (async () => {
      const [contacts, members] = await Promise.all([
        supabase
          .from("contact_submissions")
          .select("id, name, email, subject, message, created_at")
          .order("created_at", { ascending: false })
          .limit(1000),
        supabase
          .from("community_members")
          .select("id, full_name, father_name, email, country, city, phone, certificate_number, accepted_at, created_at")
          .order("created_at", { ascending: false })
          .limit(1000),
      ]);

      if (contacts.error) toast.error("Failed to load contacts", { description: contacts.error.message });
      if (members.error) toast.error("Failed to load members", { description: members.error.message });

      const merged: Item[] = [
        ...((contacts.data ?? []).map((r) => ({
          kind: "contact" as const,
          id: r.id,
          created_at: r.created_at,
          name: r.name,
          email: r.email,
          subject: r.subject,
          message: r.message,
        }))),
        ...((members.data ?? []).map((m) => ({
          kind: "noahide" as const,
          id: m.id,
          created_at: m.created_at,
          name: m.full_name,
          email: m.email,
          father_name: m.father_name,
          country: m.country,
          city: m.city,
          phone: m.phone,
          certificate_number: m.certificate_number,
        }))),
      ].sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));

      setItems(merged);
      setLoading(false);
    })();
  }, [authLoading, user, isAdmin, navigate]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const fromTs = from ? +new Date(from) : null;
    const toTs = to ? +new Date(to) + 24 * 60 * 60 * 1000 : null;
    return items.filter((it) => {
      if (filter !== "all" && it.kind !== filter) return false;
      const ts = +new Date(it.created_at);
      if (fromTs && ts < fromTs) return false;
      if (toTs && ts > toTs) return false;
      if (!q) return true;
      const haystack =
        it.kind === "contact"
          ? `${it.name} ${it.email} ${it.subject} ${it.message}`
          : `${it.name} ${it.email} ${it.father_name} ${it.country ?? ""} ${it.city ?? ""} ${it.phone ?? ""} ${it.certificate_number}`;
      return haystack.toLowerCase().includes(q);
    });
  }, [items, search, filter, from, to]);

  const counts = useMemo(
    () => ({
      all: items.length,
      contact: items.filter((i) => i.kind === "contact").length,
      noahide: items.filter((i) => i.kind === "noahide").length,
    }),
    [items],
  );

  const exportCsv = () => {
    const header = ["Type", "Date", "Name", "Email", "Subject/Cert", "Details"];
    const rows = filtered.map((it) =>
      it.kind === "contact"
        ? ["Contact", new Date(it.created_at).toISOString(), it.name, it.email, it.subject, it.message.replace(/\s+/g, " ")]
        : [
            "Noahide",
            new Date(it.created_at).toISOString(),
            it.name,
            it.email,
            it.certificate_number,
            `Father: ${it.father_name}; ${[it.city, it.country].filter(Boolean).join(", ")}; ${it.phone ?? ""}`,
          ],
    );
    const csv = [header, ...rows]
      .map((r) => r.map(csvCell).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `inbox-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (authLoading || loading) {
    return (
      <>
        <section className="container py-24 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-accent" />
        </section>
      </>
    );
  }

  if (!isAdmin) {
    return (
      <>
        <Seo title="Admin — Inbox" description="Submissions inbox" noindex />
        <section className="container py-24 text-center">
          <h1 className="font-serif text-4xl">Access denied</h1>
        </section>
      </>
    );
  }

  return (
    <>
      <Seo title="Admin — Inbox" description="All submissions" noindex />
      <section className="container py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-accent">Admin</p>
            <h1 className="mt-2 font-serif text-4xl md:text-5xl">Inbox</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Contact submissions and Noahide community signups, newest first.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm"><Link to="/admin">Dashboard</Link></Button>
            <Button variant="outline" size="sm" onClick={exportCsv} disabled={!filtered.length}>
              <Download className="mr-2 h-4 w-4" /> Export CSV
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-8 grid gap-3 md:grid-cols-[1fr_auto_auto_auto] md:items-end">
          <div>
            <label className="text-xs uppercase tracking-widest text-muted-foreground">Search</label>
            <div className="relative mt-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name, email, subject, message, certificate…"
                className="pl-9"
              />
            </div>
          </div>
          <div>
            <label className="text-xs uppercase tracking-widest text-muted-foreground">From</label>
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-xs uppercase tracking-widest text-muted-foreground">To</label>
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="mt-1" />
          </div>
          {(search || from || to) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { setSearch(""); setFrom(""); setTo(""); }}
            >
              Clear
            </Button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {(["all", "contact", "noahide"] as Filter[]).map((k) => (
            <Button
              key={k}
              variant={filter === k ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(k)}
            >
              {k === "all" ? "All" : k === "contact" ? "Contact" : "Noahide"}
              <span className="ml-2 rounded-sm bg-background/30 px-1.5 py-0.5 text-[10px]">
                {counts[k]}
              </span>
            </Button>
          ))}
          <span className="ml-auto self-center text-xs text-muted-foreground">
            Showing {filtered.length} of {items.length}
          </span>
        </div>

        {/* List */}
        <div className="mt-6 space-y-3">
          {filtered.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">No submissions match your filters.</p>
          ) : (
            filtered.map((it) => (
              <article
                key={`${it.kind}-${it.id}`}
                className="rounded-sm border border-border bg-card p-5 shadow-soft"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-1 inline-flex h-8 w-8 items-center justify-center rounded-full ${
                        it.kind === "contact"
                          ? "bg-[hsl(var(--burgundy-rich)/0.12)] text-burgundy"
                          : "bg-[hsl(var(--gold-rich)/0.18)] text-accent"
                      }`}
                    >
                      {it.kind === "contact" ? <Mail className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                          {it.kind === "contact" ? "Contact" : "Noahide signup"}
                        </span>
                        {it.kind === "contact" && (
                          <code className="rounded-sm border border-border bg-muted/40 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                            {submissionRef(it.id)}
                          </code>
                        )}
                        {it.kind === "noahide" && (
                          <code className="rounded-sm border border-border bg-muted/40 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                            {it.certificate_number}
                          </code>
                        )}
                      </div>
                      <h2 className="mt-1 font-serif text-lg">
                        {it.kind === "contact" ? it.subject : `${it.name} joined the community`}
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        <strong className="text-foreground">{it.name}</strong>
                        {" · "}
                        <a href={`mailto:${it.email}`} className="text-accent hover:underline" dir="ltr">
                          {it.email}
                        </a>
                        {it.kind === "noahide" && (
                          <>
                            {" · "}Father: {it.father_name}
                            {(it.city || it.country) && <> · {[it.city, it.country].filter(Boolean).join(", ")}</>}
                            {it.phone && <> · <span dir="ltr">{it.phone}</span></>}
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                  <span className="font-sans text-xs uppercase tracking-widest text-foreground/50">
                    {new Date(it.created_at).toLocaleString()}
                  </span>
                </div>
                {it.kind === "contact" && (
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground/85">
                    {it.message}
                  </p>
                )}
              </article>
            ))
          )}
        </div>
      </section>
    </>
  );
};

const csvCell = (c: unknown) => {
  let s = String(c ?? "");
  // Neutralize spreadsheet formulas planted by visitors.
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
};

export default AdminInbox;
