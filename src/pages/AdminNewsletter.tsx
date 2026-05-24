import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Send, Clock, Save, Trash2, Loader2 } from "lucide-react";
import { Markdown } from "@/components/Markdown";
import { CampaignHistoryRow } from "@/components/admin/CampaignHistoryRow";

type Campaign = {
  id: string;
  subject: string;
  body_markdown: string;
  article_ids: string[];
  kind: "custom" | "auto_weekly";
  status: "draft" | "scheduled" | "sending" | "sent" | "canceled" | "failed";
  scheduled_at: string | null;
  sent_at: string | null;
  recipient_count: number;
  created_at: string;
};

type Article = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  published_at: string | null;
};

type Subscriber = {
  id: string;
  email: string;
  subscribed_at: string;
  unsubscribed_at: string | null;
  last_sent_at: string | null;
};

const AdminNewsletter = () => {
  const [tab, setTab] = useState("compose");

  // compose state
  const [mode, setMode] = useState<"quick" | "custom">("quick");
  const [subject, setSubject] = useState("");
  const [bodyMd, setBodyMd] = useState("");
  const [selectedArticleIds, setSelectedArticleIds] = useState<string[]>([]);
  const [scheduledAt, setScheduledAt] = useState("");
  const [busy, setBusy] = useState(false);

  // data
  const [articles, setArticles] = useState<Article[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const [art, camp, subs] = await Promise.all([
      supabase
        .from("cms_articles")
        .select("id, title, slug, excerpt, published_at")
        .eq("status", "published")
        .order("published_at", { ascending: false })
        .limit(50),
      supabase
        .from("newsletter_campaigns")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100),
      supabase
        .from("newsletter_subscribers")
        .select("id, email, subscribed_at, unsubscribed_at, last_sent_at")
        .order("subscribed_at", { ascending: false })
        .limit(1000),
    ]);
    if (art.error) toast.error("Failed to load articles", { description: art.error.message });
    else setArticles((art.data ?? []) as Article[]);
    if (camp.error) toast.error("Failed to load campaigns", { description: camp.error.message });
    else setCampaigns((camp.data ?? []) as Campaign[]);
    if (subs.error) toast.error("Failed to load subscribers", { description: subs.error.message });
    else setSubscribers((subs.data ?? []) as Subscriber[]);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const activeSubscribers = useMemo(
    () => subscribers.filter((s) => !s.unsubscribed_at),
    [subscribers],
  );

  const toggleArticle = (id: string) =>
    setSelectedArticleIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const resetCompose = () => {
    setSubject("");
    setBodyMd("");
    setSelectedArticleIds([]);
    setScheduledAt("");
  };

  const buildPayload = () => {
    const subj = subject.trim() || (mode === "quick" ? `This week from MESSIAHERA` : "");
    if (!subj) {
      toast.error("Subject is required");
      return null;
    }
    if (mode === "quick" && selectedArticleIds.length === 0) {
      toast.error("Pick at least one article for the quick digest");
      return null;
    }
    return {
      subject: subj,
      body_markdown: bodyMd,
      article_ids: selectedArticleIds,
    };
  };

  const saveCampaign = async (
    overrides: Partial<Pick<Campaign, "status" | "scheduled_at">> = {},
  ): Promise<Campaign | null> => {
    const payload = buildPayload();
    if (!payload) return null;
    setBusy(true);
    const { data, error } = await supabase
      .from("newsletter_campaigns")
      .insert({
        ...payload,
        kind: "custom",
        status: overrides.status ?? "draft",
        scheduled_at: overrides.scheduled_at ?? null,
      })
      .select("*")
      .single();
    setBusy(false);
    if (error || !data) {
      toast.error("Save failed", { description: error?.message });
      return null;
    }
    return data as Campaign;
  };

  const handleSaveDraft = async () => {
    const c = await saveCampaign({ status: "draft" });
    if (c) {
      toast.success("Saved as draft");
      resetCompose();
      load();
    }
  };

  const handleSchedule = async () => {
    if (!scheduledAt) {
      toast.error("Pick a date and time first");
      return;
    }
    const iso = new Date(scheduledAt).toISOString();
    if (+new Date(iso) < Date.now()) {
      toast.error("Scheduled time must be in the future");
      return;
    }
    const c = await saveCampaign({ status: "scheduled", scheduled_at: iso });
    if (c) {
      toast.success("Scheduled", {
        description: `Will send to ${activeSubscribers.length} subscribers on ${new Date(iso).toLocaleString()}`,
      });
      resetCompose();
      load();
    }
  };

  const handleSendNow = async () => {
    if (!confirm(`Send this newsletter now to ${activeSubscribers.length} subscribers?`)) return;
    const c = await saveCampaign({ status: "scheduled", scheduled_at: new Date().toISOString() });
    if (!c) return;
    setBusy(true);
    const { data, error } = await supabase.functions.invoke("send-custom-newsletter", {
      body: { campaign_id: c.id },
    });
    setBusy(false);
    if (error) {
      toast.error("Send failed", { description: error.message });
      return;
    }
    const d = data as { sent?: number; total?: number };
    toast.success(`Sent to ${d?.sent ?? 0} of ${d?.total ?? 0} subscribers`);
    resetCompose();
    load();
  };

  const handleCancel = async (id: string) => {
    if (!confirm("Cancel this scheduled newsletter?")) return;
    const { error } = await supabase
      .from("newsletter_campaigns")
      .update({ status: "canceled" })
      .eq("id", id);
    if (error) toast.error("Cancel failed", { description: error.message });
    else {
      toast.success("Canceled");
      load();
    }
  };

  const handleDeleteCampaign = async (id: string) => {
    if (!confirm("Delete this campaign? This cannot be undone.")) return;
    const { error } = await supabase.from("newsletter_campaigns").delete().eq("id", id);
    if (error) toast.error("Delete failed", { description: error.message });
    else {
      toast.success("Deleted");
      load();
    }
  };

  const handleDeleteSubscriber = async (id: string) => {
    if (!confirm("Remove this subscriber?")) return;
    const { error } = await supabase.from("newsletter_subscribers").delete().eq("id", id);
    if (error) toast.error("Delete failed", { description: error.message });
    else {
      setSubscribers((s) => s.filter((x) => x.id !== id));
      toast.success("Removed");
    }
  };

  const handleSendWeeklyNow = async () => {
    if (!confirm("Send the automatic weekly digest now to all subscribers?")) return;
    setBusy(true);
    const { data, error } = await supabase.functions.invoke("send-weekly-newsletter", { body: {} });
    setBusy(false);
    if (error) {
      toast.error("Send failed", { description: error.message });
      return;
    }
    const d = data as { sent?: number; total?: number; reason?: string };
    if (d?.reason === "no_new_articles") toast.info("No new articles in the last 8 days.");
    else if (d?.reason === "no_subscribers") toast.info("No active subscribers.");
    else toast.success(`Sent to ${d?.sent ?? 0} of ${d?.total ?? 0} subscribers`);
    load();
  };

  const handleProcessScheduledNow = async () => {
    setBusy(true);
    const { data, error } = await supabase.functions.invoke("process-scheduled-newsletters", { body: {} });
    setBusy(false);
    if (error) {
      toast.error("Processor failed", { description: error.message });
      return;
    }
    const d = (data as { processed?: number }) ?? {};
    toast.success(`Scheduled processor ran — ${d.processed ?? 0} campaign(s) handled`);
    load();
  };

  const scheduled = campaigns.filter((c) => c.status === "scheduled" || c.status === "sending");
  const history = campaigns.filter((c) => c.status !== "scheduled" && c.status !== "sending");

  return (
    <section className="container py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          <strong className="text-foreground">{activeSubscribers.length}</strong> active subscribers ·{" "}
          {subscribers.length} total
        </p>
        <p className="text-xs text-muted-foreground">
          Weekly digest auto-sends every <strong>Sunday 10:00 Israel time</strong>.
        </p>
      </div>

      <div className="mb-6 rounded-lg border bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold">Manual triggers (testing)</h2>
            <p className="text-xs text-muted-foreground">
              Run the scheduled jobs immediately to verify before the next automatic run.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleSendWeeklyNow} disabled={busy} variant="default" size="sm">
              {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
              Send weekly digest now
            </Button>
            <Button onClick={handleProcessScheduledNow} disabled={busy} variant="outline" size="sm">
              {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Clock className="mr-2 h-4 w-4" />}
              Run scheduled processor (5-min job)
            </Button>
          </div>
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="compose">Compose</TabsTrigger>
          <TabsTrigger value="scheduled">
            Scheduled {scheduled.length > 0 && <Badge variant="secondary" className="ml-2">{scheduled.length}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="subscribers">Subscribers</TabsTrigger>
        </TabsList>

        {/* COMPOSE TAB */}
        <TabsContent value="compose" className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-4">
            <div className="flex gap-2">
              <Button variant={mode === "quick" ? "default" : "outline"} size="sm" onClick={() => setMode("quick")}>
                Quick digest
              </Button>
              <Button variant={mode === "custom" ? "default" : "outline"} size="sm" onClick={() => setMode("custom")}>
                Custom message
              </Button>
            </div>

            <div>
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={mode === "quick" ? "This week from MESSIAHERA" : "Subject line"}
                className="mt-1"
              />
            </div>

            {mode === "custom" && (
              <div>
                <Label htmlFor="body">Message (Markdown)</Label>
                <Textarea
                  id="body"
                  value={bodyMd}
                  onChange={(e) => setBodyMd(e.target.value)}
                  rows={10}
                  placeholder={"Dear friends,\n\nThis week we are sharing…"}
                  className="mt-1 font-mono text-sm"
                />
              </div>
            )}

            <div>
              <Label>Articles to feature ({selectedArticleIds.length})</Label>
              <div className="mt-1 max-h-72 overflow-y-auto rounded-md border border-border">
                {loading ? (
                  <p className="p-4 text-sm text-muted-foreground">Loading…</p>
                ) : articles.length === 0 ? (
                  <p className="p-4 text-sm text-muted-foreground">No published articles yet.</p>
                ) : (
                  <ul className="divide-y divide-border">
                    {articles.map((a) => (
                      <li key={a.id} className="flex items-start gap-3 p-3">
                        <Checkbox
                          id={`a-${a.id}`}
                          checked={selectedArticleIds.includes(a.id)}
                          onCheckedChange={() => toggleArticle(a.id)}
                          className="mt-1"
                        />
                        <label htmlFor={`a-${a.id}`} className="flex-1 cursor-pointer">
                          <p className="font-serif text-sm">{a.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {a.published_at
                              ? new Date(a.published_at).toLocaleDateString()
                              : "Unpublished"}{" "}
                            · {a.excerpt?.slice(0, 100)}
                          </p>
                        </label>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <div>
                <Label htmlFor="schedule">Schedule (optional)</Label>
                <Input
                  id="schedule"
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <Button onClick={handleSendNow} disabled={busy} className="btn-royal border-0">
                {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                Send now
              </Button>
              <Button onClick={handleSchedule} disabled={busy || !scheduledAt} variant="outline">
                <Clock className="mr-2 h-4 w-4" /> Schedule
              </Button>
              <Button onClick={handleSaveDraft} disabled={busy} variant="outline">
                <Save className="mr-2 h-4 w-4" /> Save draft
              </Button>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="font-serif text-lg">Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-sm border border-border bg-card p-5">
                {subject ? (
                  <h2 className="font-serif text-xl">{subject}</h2>
                ) : (
                  <p className="text-xs italic text-muted-foreground">Add a subject…</p>
                )}
                {mode === "custom" && bodyMd && (
                  <div className="mt-3 text-sm">
                    <Markdown source={bodyMd} />
                  </div>
                )}
                {selectedArticleIds.length > 0 && (
                  <ul className="mt-4 space-y-3 border-t border-border pt-4">
                    {articles
                      .filter((a) => selectedArticleIds.includes(a.id))
                      .map((a) => (
                        <li key={a.id} className="rounded-sm border-l-2 border-[hsl(var(--gold-rich))] bg-muted/30 p-3">
                          <p className="font-serif">{a.title}</p>
                          <p className="mt-1 text-xs text-muted-foreground">{a.excerpt?.slice(0, 140)}</p>
                        </li>
                      ))}
                  </ul>
                )}
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                A site-branded header, footer, and unsubscribe link are added automatically.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SCHEDULED TAB */}
        <TabsContent value="scheduled" className="mt-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-lg">Scheduled & in progress</h2>
            <Button onClick={handleSendWeeklyNow} disabled={busy} variant="outline" size="sm">
              <Send className="mr-2 h-4 w-4" /> Trigger weekly digest now
            </Button>
          </div>
          {scheduled.length === 0 ? (
            <p className="rounded-md border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              Nothing scheduled. Use the Compose tab to schedule a newsletter.
            </p>
          ) : (
            <ul className="space-y-2">
              {scheduled.map((c) => (
                <li
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-border bg-card p-4"
                >
                  <div>
                    <p className="font-serif text-base">{c.subject}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.kind === "auto_weekly" ? "Auto weekly" : "Custom"} ·{" "}
                      {c.scheduled_at ? new Date(c.scheduled_at).toLocaleString() : "—"} ·{" "}
                      {c.article_ids.length} article(s)
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant={c.status === "sending" ? "default" : "secondary"}>{c.status}</Badge>
                    <Button variant="outline" size="sm" onClick={() => handleCancel(c.id)}>
                      Cancel
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        {/* HISTORY TAB */}
        <TabsContent value="history" className="mt-6">
          <h2 className="mb-4 font-serif text-lg">Past newsletters</h2>
          {history.length === 0 ? (
            <p className="rounded-md border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No newsletters sent yet.
            </p>
          ) : (
            <ul className="space-y-2">
              {history.map((c) => (
                <li
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-border bg-card p-4"
                >
                  <div>
                    <p className="font-serif text-base">{c.subject}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.sent_at
                        ? `Sent ${new Date(c.sent_at).toLocaleString()}`
                        : new Date(c.created_at).toLocaleString()}{" "}
                      · {c.recipient_count} recipient(s)
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        c.status === "sent" ? "default" : c.status === "failed" ? "destructive" : "secondary"
                      }
                    >
                      {c.status}
                    </Badge>
                    <Button variant="ghost" size="sm" onClick={() => handleDeleteCampaign(c.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        {/* SUBSCRIBERS TAB */}
        <TabsContent value="subscribers" className="mt-6">
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : subscribers.length === 0 ? (
            <p className="rounded-md border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No subscribers yet.
            </p>
          ) : (
            <ul className="space-y-2">
              {subscribers.map((r) => (
                <li
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-border bg-card px-4 py-3"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-sans text-sm" dir="ltr">
                      <strong>{r.email}</strong>
                      {r.unsubscribed_at && (
                        <span className="ml-2 rounded-sm bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                          unsubscribed
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Joined {new Date(r.subscribed_at).toLocaleDateString()}
                      {r.last_sent_at && ` · last sent ${new Date(r.last_sent_at).toLocaleDateString()}`}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => handleDeleteSubscriber(r.id)}>
                    Remove
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
      </Tabs>
    </section>
  );
};

export default AdminNewsletter;
