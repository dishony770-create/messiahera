import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "@/hooks/use-toast";
import { YouTubeEmbed, getYouTubeId } from "@/components/YouTubeEmbed";

type GeulahVideo = { youtube_url: string; eyebrow: string; title: string };

const AdminSiteContent = () => {
  const navigate = useNavigate();
  const { user, isAdmin, loading } = useAuth();
  const [form, setForm] = useState<GeulahVideo>({ youtube_url: "", eyebrow: "", title: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate("/auth");
      return;
    }
    if (!isAdmin) return;
    (async () => {
      const { data } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", "home_geulah_video")
        .maybeSingle();
      if (data?.value) setForm(data.value as GeulahVideo);
    })();
  }, [loading, user, isAdmin, navigate]);

  const save = async () => {
    if (form.youtube_url && !getYouTubeId(form.youtube_url)) {
      toast({ title: "Invalid YouTube URL", description: "Paste a full YouTube link or video ID.", variant: "destructive" });
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from("site_settings")
      .update({ value: form as unknown as Record<string, unknown>, updated_by: user?.id })
      .eq("key", "home_geulah_video");
    setSaving(false);
    if (error) {
      toast({ title: "Save failed", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Saved", description: "Home page video updated." });
  };

  if (loading) return <Layout><section className="container py-32 text-center text-sm text-muted-foreground">Loading…</section></Layout>;
  if (!user) return null;
  if (!isAdmin) {
    return (
      <Layout>
        <Seo title="Admin" description="Admin" noindex />
        <section className="container py-24 text-center">
          <h1 className="font-serif text-4xl">Access denied</h1>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      <Seo title="Admin — Site Content" description="Manage editable site content" noindex />
      <section className="container py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-accent">Admin</p>
            <h1 className="mt-2 font-serif text-4xl md:text-5xl">Site Content</h1>
          </div>
          <Button asChild variant="outline"><Link to="/admin">Back</Link></Button>
        </div>

        <Card className="mt-10 p-6 md:p-8">
          <h2 className="font-serif text-2xl">Home — Era of Redemption Video</h2>
          <p className="mt-2 text-sm text-muted-foreground">Paste a YouTube link. The video will be embedded on the homepage instead of hosted on your site.</p>

          <div className="mt-6 grid gap-4">
            <div>
              <Label htmlFor="yt">YouTube URL</Label>
              <Input
                id="yt"
                value={form.youtube_url}
                onChange={(e) => setForm((f) => ({ ...f, youtube_url: e.target.value }))}
                placeholder="https://www.youtube.com/watch?v=…"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="eyebrow">Eyebrow (small text above title)</Label>
              <Input
                id="eyebrow"
                value={form.eyebrow}
                onChange={(e) => setForm((f) => ({ ...f, eyebrow: e.target.value }))}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                className="mt-1"
              />
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <Button onClick={save} disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
          </div>

          {form.youtube_url && getYouTubeId(form.youtube_url) && (
            <div className="mt-8">
              <p className="mb-3 text-xs uppercase tracking-widest text-muted-foreground">Preview</p>
              <div className="overflow-hidden rounded-sm ring-1 ring-accent/30">
                <YouTubeEmbed url={form.youtube_url} />
              </div>
            </div>
          )}
        </Card>
      </section>
    </Layout>
  );
};

export default AdminSiteContent;
