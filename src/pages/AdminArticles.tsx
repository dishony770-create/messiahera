import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "@/hooks/use-toast";
import { CONTENT_TYPE_LABEL, STATUS_LABELS, type CmsArticle, type CmsArticleStatus } from "@/lib/cms-articles";
import { cn } from "@/lib/utils";

const STATUS_FILTERS: ("all" | CmsArticleStatus)[] = ["all", "draft", "pending", "published"];
const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "views", label: "Most viewed (legacy)" },
] as const;
type SortKey = (typeof SORT_OPTIONS)[number]["value"];

const AdminArticles = () => {
  const navigate = useNavigate();
  const { user, isAdmin, emailVerified, loading, can } = useAuth();
  const [rows, setRows] = useState<CmsArticle[]>([]);
  const [viewCounts, setViewCounts] = useState<Record<string, number>>({});
  const [filter, setFilter] = useState<(typeof STATUS_FILTERS)[number]>("all");
  const [sort, setSort] = useState<SortKey>("newest");
  const [busy, setBusy] = useState<string | null>(null);

  const load = async () => {
    const [{ data, error }, viewsRes] = await Promise.all([
      supabase.from("cms_articles").select("*").order("updated_at", { ascending: false }),
      supabase.from("article_views").select("article_id, views"),
    ]);
    if (error) {
      toast({ title: "Failed to load", description: error.message, variant: "destructive" });
      return;
    }
    setRows((data ?? []) as CmsArticle[]);
    const map: Record<string, number> = {};
    for (const r of viewsRes.data ?? []) map[r.article_id as string] = Number(r.views);
    setViewCounts(map);
  };

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate("/auth");
      return;
    }
    if (isAdmin) load();
  }, [loading, user, isAdmin, navigate]);

  const setStatus = async (id: string, status: CmsArticleStatus) => {
    setBusy(id);
    const patch: Partial<CmsArticle> = { status };
    if (status === "published") patch.published_at = new Date().toISOString();
    const { error } = await supabase.from("cms_articles").update(patch).eq("id", id);
    setBusy(null);
    if (error) {
      toast({ title: "Update failed", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Saved", description: STATUS_LABELS[status] });
    load();
  };

  const remove = async (id: string, title: string) => {
    if (!confirm(`Delete article "${title}"? This cannot be undone.`)) return;
    setBusy(id);
    const { error } = await supabase.from("cms_articles").delete().eq("id", id);
    setBusy(null);
    if (error) {
      toast({ title: "Delete failed", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Deleted" });
    load();
  };

  if (loading) return <><section className="container py-32 text-center text-sm">Loading…</section></>;
  if (!user) return null;
  if (!isAdmin) {
    return (
      <>
        <Seo title="Admin" description="Admin" noindex />
        <section className="container py-24 text-center">
          <h1 className="font-serif text-4xl">Access denied</h1>
        </section>
      </>
    );
  }

  const filtered = filter === "all" ? rows : rows.filter((r) => r.status === filter);
  const viewsOf = (r: CmsArticle) => viewCounts[r.slug] ?? 0;
  const publishedTime = (r: CmsArticle) => +new Date(r.published_at || r.created_at);
  const visible = [...filtered].sort((a, b) => {
    if (sort === "views") return viewsOf(b) - viewsOf(a);
    if (sort === "oldest") return publishedTime(a) - publishedTime(b);
    return publishedTime(b) - publishedTime(a);
  });

  return (
    <>
      <Seo title="Admin — Articles" description="Manage articles" noindex />
      <section className="container py-8 sm:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-accent">Admin</p>
            <h1 className="mt-2 font-serif text-4xl md:text-5xl">Articles</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {can("views") && <Button asChild variant="outline">
              <Link to="/admin/views">Legacy article views</Link>
            </Button>}
            <Button asChild>
              <Link to="/admin/articles/new">New article</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/admin">Back to admin</Link>
            </Button>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={cn(
                  "rounded-sm border px-3 py-1.5 font-sans text-xs uppercase tracking-widest transition-all",
                  filter === s
                    ? "border-burgundy bg-burgundy text-burgundy-foreground"
                    : "border-border text-foreground/70 hover:border-accent hover:text-accent",
                )}
              >
                {s === "all" ? "All" : STATUS_LABELS[s]}
                {s !== "all" && (
                  <span className="ml-1.5 text-[10px] opacity-70">
                    ({rows.filter((r) => r.status === s).length})
                  </span>
                )}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="self-center font-sans text-[11px] uppercase tracking-widest text-muted-foreground">Sort:</span>
            {SORT_OPTIONS.map((o) => (
              <button
                key={o.value}
                onClick={() => setSort(o.value)}
                className={cn(
                  "rounded-sm border px-3 py-1.5 font-sans text-xs uppercase tracking-widest transition-all",
                  sort === o.value
                    ? "border-[hsl(var(--gold-rich))] bg-[hsl(var(--gold-rich))]/15 text-[hsl(var(--gold-deep))]"
                    : "border-border text-foreground/70 hover:border-accent hover:text-accent",
                )}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 overflow-x-auto rounded-md border border-border">
          <table className="w-full font-sans text-sm">
            <thead className="bg-muted text-left text-xs uppercase tracking-widest text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Topic</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Published</th>
                <th className="px-4 py-3">Legacy views</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">
                    No articles in this view.
                  </td>
                </tr>
              )}
              {visible.map((r) => (
                <tr key={r.id} className="border-t border-border align-top">
                  <td className="px-4 py-3">
                    <Link to={`/admin/articles/${r.id}/edit`} className="font-serif text-base hover:text-accent">
                      {r.title}
                    </Link>
                    <p className="font-mono text-[11px] text-muted-foreground">{r.slug}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "inline-block rounded-sm px-2 py-1 text-[11px] uppercase tracking-widest",
                        r.status === "published" && "bg-[hsl(var(--gold-rich))]/15 text-[hsl(var(--gold-deep))]",
                        r.status === "pending" && "bg-burgundy/10 text-burgundy",
                        r.status === "draft" && "bg-muted text-muted-foreground",
                      )}
                    >
                      {STATUS_LABELS[r.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <div>{r.category}</div>
                    {r.topic_slug && (
                      <div className="text-[10px] text-muted-foreground">→ {r.topic_slug}</div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-block rounded-full border border-[hsl(var(--gold-rich))] bg-[hsl(var(--gold-rich)/0.15)] px-2 py-1 text-[10px] uppercase tracking-widest text-[hsl(var(--gold-deep))]">
                      {CONTENT_TYPE_LABEL[r.content_type] ?? r.content_type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {r.published_at ? new Date(r.published_at).toLocaleDateString() : "—"}
                  </td>
                  <td className="px-4 py-3 text-xs tabular-nums text-muted-foreground">
                    {viewsOf(r).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      {r.status === "draft" && (
                        <Button size="sm" variant="outline" disabled={busy === r.id} onClick={() => setStatus(r.id, "pending")}>
                          Submit
                        </Button>
                      )}
                      {r.status === "pending" && (
                        <>
                          <Button size="sm" disabled={busy === r.id} onClick={() => setStatus(r.id, "published")}>
                            Approve & publish
                          </Button>
                          <Button size="sm" variant="outline" disabled={busy === r.id} onClick={() => setStatus(r.id, "draft")}>
                            Send back
                          </Button>
                        </>
                      )}
                      {r.status === "published" && (
                        <Button size="sm" variant="outline" disabled={busy === r.id} onClick={() => setStatus(r.id, "draft")}>
                          Unpublish
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" asChild>
                        <Link to={`/admin/articles/${r.id}/edit`}>Edit</Link>
                      </Button>
                      <Button size="sm" variant="ghost" disabled={busy === r.id} onClick={() => remove(r.id, r.title)} className="text-burgundy hover:text-burgundy">
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-6 font-sans text-xs text-muted-foreground">
          Only <strong>Published</strong> articles appear on the public site.
        </p>
      </section>
    </>
  );
};

export default AdminArticles;
