import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import { submissionRef } from "@/lib/contact-ref";

type Submission = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  created_at: string;
};

const AdminContacts = () => {
  const navigate = useNavigate();
  const { user, isAdmin, emailVerified, loading } = useAuth();
  const [rows, setRows] = useState<Submission[]>([]);
  const [fetching, setFetching] = useState(false);

  const load = async () => {
    setFetching(true);
    const { data, error } = await supabase
      .from("contact_submissions")
      .select("id, name, email, subject, message, created_at")
      .order("created_at", { ascending: false })
      .limit(500);
    setFetching(false);
    if (error) {
      toast.error("Failed to load submissions", { description: error.message });
      return;
    }
    setRows((data ?? []) as Submission[]);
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
    if (!confirm("Delete this submission?")) return;
    const { error } = await supabase.from("contact_submissions").delete().eq("id", id);
    if (error) {
      toast.error("Delete failed", { description: error.message });
      return;
    }
    setRows((r) => r.filter((x) => x.id !== id));
    toast.success("Deleted");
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
        <Seo title="Admin — Contacts" description="Contact submissions" noindex />
        <section className="container py-24 text-center">
          <h1 className="font-serif text-4xl">Access denied</h1>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      <Seo title="Admin — Contacts" description="Contact submissions" noindex />
      <section className="container py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-accent">Admin</p>
            <h1 className="mt-2 font-serif text-4xl md:text-5xl">Contact Submissions</h1>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline">
              <Link to="/admin">Article views</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/admin/donations">Donations</Link>
            </Button>
          </div>
        </div>

        <div className="mt-10">
          {fetching ? (
            <p className="font-sans text-muted-foreground">Loading...</p>
          ) : rows.length === 0 ? (
            <p className="font-sans text-muted-foreground">No submissions yet.</p>
          ) : (
            <ul className="space-y-4">
              {rows.map((r) => (
                <li
                  key={r.id}
                  className="rounded-sm border border-border bg-card p-6 shadow-soft"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <code
                        className="inline-block rounded-sm border border-border bg-muted/40 px-2 py-0.5 font-mono text-[11px] tracking-widest text-muted-foreground"
                        title={r.id}
                      >
                        {submissionRef(r.id)}
                      </code>
                      <h2 className="mt-2 font-serif text-xl">{r.subject}</h2>
                      <p className="mt-1 font-sans text-sm text-muted-foreground">
                        From <strong className="text-foreground">{r.name}</strong> ·{" "}
                        <a
                          href={`mailto:${r.email}?subject=Re: [${submissionRef(r.id)}] ${encodeURIComponent(r.subject)}`}
                          className="text-accent hover:underline"
                        >
                          {r.email}
                        </a>
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-sans text-xs uppercase tracking-widest text-foreground/50">
                        {new Date(r.created_at).toLocaleString()}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(r.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                  <p className="mt-4 whitespace-pre-wrap font-sans text-sm leading-relaxed text-foreground/85">
                    {r.message}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default AdminContacts;
