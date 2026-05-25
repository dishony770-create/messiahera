import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";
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
type CarouselItem = { title: string; youtube_url: string };
type VideosCarousel = { items: CarouselItem[]; eyebrow?: string; title?: string };

const AdminSiteContent = () => {
  const navigate = useNavigate();
  const { user, isAdmin, loading } = useAuth();
  const [form, setForm] = useState<GeulahVideo>({ youtube_url: "", eyebrow: "", title: "" });
  const [saving, setSaving] = useState(false);

  const [carousel, setCarousel] = useState<VideosCarousel>({ items: [], eyebrow: "", title: "" });
  const [savingCarousel, setSavingCarousel] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate("/auth");
      return;
    }
    if (!isAdmin) return;
    (async () => {
      const [{ data: geulah }, { data: car }] = await Promise.all([
        supabase.from("site_settings").select("value").eq("key", "home_geulah_video").maybeSingle(),
        supabase.from("site_settings").select("value").eq("key", "home_videos_carousel").maybeSingle(),
      ]);
      if (geulah?.value) setForm(geulah.value as GeulahVideo);
      if (car?.value) {
        const v = car.value as VideosCarousel;
        setCarousel({ items: v.items || [], eyebrow: v.eyebrow || "", title: v.title || "" });
      }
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
      .update({ value: form as never, updated_by: user?.id })
      .eq("key", "home_geulah_video");
    setSaving(false);
    if (error) {
      toast({ title: "Save failed", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Saved", description: "Home page video updated." });
  };

  const saveCarousel = async () => {
    const bad = carousel.items.find((it) => it.youtube_url && !getYouTubeId(it.youtube_url));
    if (bad) {
      toast({ title: "Invalid YouTube URL", description: bad.youtube_url, variant: "destructive" });
      return;
    }
    const cleaned: VideosCarousel = {
      items: carousel.items.filter((it) => it.youtube_url.trim()),
      eyebrow: carousel.eyebrow?.trim() || "",
      title: carousel.title?.trim() || "",
    };
    setSavingCarousel(true);
    const { error } = await supabase
      .from("site_settings")
      .upsert(
        { key: "home_videos_carousel", value: cleaned as never, updated_by: user?.id },
        { onConflict: "key" }
      );
    setSavingCarousel(false);
    if (error) {
      toast({ title: "Save failed", description: error.message, variant: "destructive" });
      return;
    }
    setCarousel(cleaned);
    toast({ title: "Saved", description: "Videos carousel updated." });
  };

  const updateItem = (idx: number, patch: Partial<CarouselItem>) => {
    setCarousel((c) => ({
      ...c,
      items: c.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
    }));
  };
  const addItem = () => {
    setCarousel((c) => ({ ...c, items: [...c.items, { title: "", youtube_url: "" }] }));
  };
  const removeItem = (idx: number) => {
    setCarousel((c) => ({ ...c, items: c.items.filter((_, i) => i !== idx) }));
  };
  const moveItem = (idx: number, dir: -1 | 1) => {
    setCarousel((c) => {
      const items = [...c.items];
      const target = idx + dir;
      if (target < 0 || target >= items.length) return c;
      [items[idx], items[target]] = [items[target], items[idx]];
      return { ...c, items };
    });
  };

  if (loading) return <><section className="container py-32 text-center text-sm text-muted-foreground">Loading…</section></>;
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

  return (
    <>
      <Seo title="Admin — Site Content" description="Manage editable site content" noindex />
      <section className="container py-8 sm:py-16">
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

        {/* Additional Videos Carousel */}
        <Card className="mt-10 p-6 md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl">Home — Additional Videos Carousel</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                These videos are merged into the same carousel as the "Era of Redemption Video" above, right after it. The section's eyebrow/title come from that block — the fields below are no longer shown on the homepage.
              </p>
            </div>
            <Button onClick={addItem} variant="outline" size="sm">
              <Plus className="h-4 w-4 mr-1" /> Add video
            </Button>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="car-eyebrow">Section eyebrow (optional)</Label>
              <Input
                id="car-eyebrow"
                value={carousel.eyebrow || ""}
                onChange={(e) => setCarousel((c) => ({ ...c, eyebrow: e.target.value }))}
                placeholder="More from the Redemption"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="car-title">Section title (optional)</Label>
              <Input
                id="car-title"
                value={carousel.title || ""}
                onChange={(e) => setCarousel((c) => ({ ...c, title: e.target.value }))}
                placeholder="Additional Videos"
                className="mt-1"
              />
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {carousel.items.length === 0 && (
              <p className="rounded-md border border-dashed border-muted-foreground/30 p-6 text-center text-sm text-muted-foreground">
                No videos yet. Click "Add video" to start.
              </p>
            )}
            {carousel.items.map((it, idx) => (
              <div key={idx} className="rounded-md border border-muted-foreground/20 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs uppercase tracking-widest text-muted-foreground">Video #{idx + 1}</p>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" onClick={() => moveItem(idx, -1)} disabled={idx === 0} aria-label="Move up">
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => moveItem(idx, 1)} disabled={idx === carousel.items.length - 1} aria-label="Move down">
                      <ArrowDown className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => removeItem(idx)} aria-label="Remove">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="mt-3 grid gap-3 md:grid-cols-[1fr_2fr]">
                  <div>
                    <Label htmlFor={`car-title-${idx}`}>Title (optional)</Label>
                    <Input
                      id={`car-title-${idx}`}
                      value={it.title}
                      onChange={(e) => updateItem(idx, { title: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor={`car-url-${idx}`}>YouTube URL</Label>
                    <Input
                      id={`car-url-${idx}`}
                      value={it.youtube_url}
                      onChange={(e) => updateItem(idx, { youtube_url: e.target.value })}
                      placeholder="https://www.youtube.com/watch?v=…"
                      className="mt-1"
                    />
                  </div>
                </div>

                {it.youtube_url && getYouTubeId(it.youtube_url) && (
                  <div className="mt-4 overflow-hidden rounded-sm ring-1 ring-accent/30">
                    <YouTubeEmbed url={it.youtube_url} />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-6 flex gap-3">
            <Button onClick={saveCarousel} disabled={savingCarousel}>
              {savingCarousel ? "Saving…" : "Save carousel"}
            </Button>
          </div>
        </Card>
      </section>
    </>
  );
};

export default AdminSiteContent;
