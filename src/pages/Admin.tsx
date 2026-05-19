import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { articles } from "@/data/articles";
import { toast } from "@/hooks/use-toast";

type Row = {
  id: string;
  title: string;
  category: string;
  seedViews: number;
  liveViews: number;
};

const Admin = () => {
  const navigate = useNavigate();
  const { user, isAdmin, emailVerified, loading } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);

  const loadCounts = async () => {
    const { data, error } = await supabase.from("article_views").select("article_id, views");
    if (error) {
      toast({ title: "Failed to load counts", description: error.message, variant: "destructive" });
      return;
    }
    const map: Record<string, number> = {};
    for (const r of data ?? []) map[r.article_id] = Number(r.views);
    setRows(
      articles.map((a) => ({
        id: a.id,
        title: a.title,
        category: a.category,
        seedViews: a.views,
        liveViews: map[a.id] ?? 0,
      })),
    );
  };

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate("/auth");
      return;
    }
    if (isAdmin) loadCounts();
  }, [loading, user, isAdmin, navigate]);

  const setViews = async (articleId: string, value: number) => {
    setBusy(articleId);
    const { error } = await supabase.rpc("set_article_views", {
      _article_id: articleId,
      _views: value,
    });
    setBusy(null);
    if (error) {
      toast({ title: "Update failed", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Saved", description: `Views set to ${value}.` });
    setDrafts((d) => ({ ...d, [articleId]: "" }));
    loadCounts();
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  if (loading) {
    return (
      <Layout>
        <section className="container py-32 text-center font-sans text-sm text-muted-foreground">
          Loading…
        </section>
      </Layout>
    );
  }

  if (!user) return null;

  if (!isAdmin) {
    return (
      <Layout>
        <Seo title="Admin" description="Admin dashboard" noindex />
        <section className="container py-24 text-center">
          <h1 className="font-serif text-4xl">Access denied</h1>
          <p className="mt-4 font-sans text-muted-foreground">
            Your account does not have admin privileges.
          </p>
          <Button onClick={signOut} variant="outline" className="mt-6">
            Sign out
          </Button>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      <Seo title="Admin — Article Views" description="Manage article view counts" noindex />
      <section className="container py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-accent">Admin</p>
            <h1 className="mt-2 font-serif text-4xl md:text-5xl">Article Views</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link to="/admin/articles">Articles</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/admin/donations">Donations</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/admin/inbox">Inbox</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/admin/contacts">Contacts</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/admin/community">בני נח</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/admin/newsletter">Newsletter</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/admin/whatsapp">WhatsApp</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/admin/site-content">Site Content</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/articles">View Articles</Link>
            </Button>
            <Button onClick={signOut} variant="outline">
              Sign out
            </Button>
          </div>
        </div>

        <div className="mt-10 overflow-x-auto rounded-md border border-border">
          <table className="w-full font-sans text-sm">
            <thead className="bg-muted text-left text-xs uppercase tracking-widest text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Article</th>
                <th className="px-4 py-3 text-right">Live views</th>
                <th className="px-4 py-3 text-right">Seed</th>
                <th className="px-4 py-3">Set / Reset</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-border align-middle">
                  <td className="px-4 py-3">
                    <Link to={`/articles/${r.id}`} className="font-serif text-base hover:text-accent">
                      {r.title}
                    </Link>
                    <p className="text-xs uppercase tracking-widest text-muted-foreground">{r.category}</p>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{r.liveViews.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">
                    {r.seedViews.toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Input
                        type="number"
                        min={0}
                        placeholder="New value"
                        value={drafts[r.id] ?? ""}
                        onChange={(e) => setDrafts((d) => ({ ...d, [r.id]: e.target.value }))}
                        className="h-9 w-32"
                      />
                      <Button
                        size="sm"
                        disabled={busy === r.id || !drafts[r.id]}
                        onClick={() => {
                          const v = Number(drafts[r.id]);
                          if (Number.isFinite(v) && v >= 0) setViews(r.id, Math.floor(v));
                        }}
                      >
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy === r.id}
                        onClick={() => {
                          if (confirm(`Reset views for "${r.title}" to 0?`)) setViews(r.id, 0);
                        }}
                      >
                        Reset
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-6 font-sans text-xs text-muted-foreground">
          Live views come from the database. Seed values are the static fallback in code used when no live data
          exists yet for sorting.
        </p>
      </section>
    </Layout>
  );
};

export default Admin;
