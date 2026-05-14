import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

type Subscriber = {
  id: string;
  email: string;
  subscribed_at: string;
  unsubscribed_at: string | null;
  last_sent_at: string | null;
};

const AdminNewsletter = () => {
  const navigate = useNavigate();
  const { user, isAdmin, loading } = useAuth();
  const [rows, setRows] = useState<Subscriber[]>([]);
  const [fetching, setFetching] = useState(false);
  const [sending, setSending] = useState(false);

  const load = async () => {
    setFetching(true);
    const { data, error } = await supabase
      .from("newsletter_subscribers")
      .select("id, email, subscribed_at, unsubscribed_at, last_sent_at")
      .order("subscribed_at", { ascending: false })
      .limit(1000);
    setFetching(false);
    if (error) {
      toast.error("Failed to load subscribers", { description: error.message });
      return;
    }
    setRows((data ?? []) as Subscriber[]);
  };

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate("/auth");
      return;
    }
    if (isAdmin) load();
  }, [loading, user, isAdmin, navigate]);

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this subscriber?")) return;
    const { error } = await supabase.from("newsletter_subscribers").delete().eq("id", id);
    if (error) {
      toast.error("Delete failed", { description: error.message });
      return;
    }
    setRows((r) => r.filter((x) => x.id !== id));
    toast.success("Removed");
  };

  const handleSendDigest = async () => {
    if (!confirm("Send the weekly digest now to all active subscribers?")) return;
    setSending(true);
    try {
      const { data, error } = await supabase.functions.invoke("send-weekly-newsletter", {
        body: {},
      });
      if (error) throw error;
      const d = data as any;
      if (d?.reason === "no_new_articles") {
        toast.info("No new articles in the last 8 days. Nothing sent.");
      } else if (d?.reason === "no_subscribers") {
        toast.info("No active subscribers.");
      } else {
        toast.success(`Sent to ${d?.sent ?? 0} of ${d?.total ?? 0} subscribers (${d?.articles ?? 0} articles)`);
        load();
      }
    } catch (e) {
      toast.error("Send failed", { description: e instanceof Error ? e.message : "" });
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <section className="container py-24 text-center">
          <p className="font-sans text-muted-foreground">Loading...</p>
        </section>
      </Layout>
    );
  }

  if (!isAdmin) {
    return (
      <Layout>
        <Seo title="Admin — Newsletter" description="Newsletter subscribers" noindex />
        <section className="container py-24 text-center">
          <h1 className="font-serif text-4xl">Access denied</h1>
        </section>
      </Layout>
    );
  }

  const active = rows.filter((r) => !r.unsubscribed_at).length;

  return (
    <Layout>
      <Seo title="Admin — Newsletter" description="Newsletter subscribers" noindex />
      <section className="container py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-accent">Admin</p>
            <h1 className="mt-2 font-serif text-4xl md:text-5xl">Newsletter</h1>
            <p className="mt-2 font-sans text-sm text-muted-foreground">
              {active} active · {rows.length} total
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link to="/admin">Article views</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/admin/contacts">Contacts</Link>
            </Button>
            <Button onClick={handleSendDigest} disabled={sending} className="btn-royal border-0">
              {sending ? "Sending…" : "Send weekly digest now"}
            </Button>
          </div>
        </div>

        <div className="mt-10">
          {fetching ? (
            <p className="font-sans text-muted-foreground">Loading...</p>
          ) : rows.length === 0 ? (
            <p className="font-sans text-muted-foreground">No subscribers yet.</p>
          ) : (
            <ul className="space-y-2">
              {rows.map((r) => (
                <li
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-border bg-card px-4 py-3 shadow-soft"
                >
                  <div className="flex-1">
                    <p className="font-sans text-sm">
                      <strong>{r.email}</strong>
                      {r.unsubscribed_at && (
                        <span className="ml-2 rounded-sm bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                          unsubscribed
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 font-sans text-xs text-muted-foreground">
                      Joined {new Date(r.subscribed_at).toLocaleDateString()}
                      {r.last_sent_at && ` · last sent ${new Date(r.last_sent_at).toLocaleDateString()}`}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => handleDelete(r.id)}>
                    Remove
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default AdminNewsletter;
