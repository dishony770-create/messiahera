import { TitleEditor } from "@/components/admin/TitleEditor";
import { metadataFields, type TitleMetadata } from "@/lib/seo-titles";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { QuestionsLog } from "@/components/admin/QuestionsLog";
import { ContentClassification } from "@/components/admin/ContentClassification";
import { classificationFields, completeClassification } from "@/lib/content-taxonomy";
import type { ContentClassification as Classification } from "@/lib/content-taxonomy";
import type { QuestionLogRow } from "@/lib/questions-log";
import { Plus, Check, X, Edit3, Lightbulb, Search, User, Mail, Copy, Clock, Send, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import {
  qaCall,
  type QaItem,
  type QaSubmission,
  type QaComment,
} from "@/lib/qa";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { qaStats } from "@/lib/qa-stats";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
export default function AdminQa() {
  const { can } = useAuth();
  const allowed = can("inbox");
  const [items, setItems] = useState<QaItem[]>([]);
  const [submissions, setSubmissions] = useState<QaSubmission[]>([]);
  const [comments, setComments] = useState<QaComment[]>([]);
  const [searches, setSearches] = useState<
    { question: string; matched_id: string | null }[]
  >([]);
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") ?? "questions";
  const setTab = (value: string) => setParams(p => { const next=new URLSearchParams(p);next.set("tab",value);return next; });
  const [edit, setEdit] = useState<string | undefined>();
  const [titles, setTitles] = useState<TitleMetadata>({});
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [source, setSource] = useState("");
  const [classification, setClassification] = useState<Classification>({analytics_format:"qa"});
  const [published, setPublished] = useState(true);
  const [selected, setSelected] = useState<QaSubmission | null>(null);
  const [reply, setReply] = useState("");
  const [replySource, setReplySource] = useState("");
  const [share, setShare] = useState(false);
  const [busy, setBusy] = useState(false);
  const [qFilter, setQFilter] = useState<"pending" | "answered" | "all">("pending");
  const [qSearch, setQSearch] = useState("");
  const [notice, setNotice] = useState("");
  const load = useCallback(async () => {
    const [a, b, c, d] = await Promise.all([
      supabase
        .from("qa_items")
        .select("id,question,answer,source,published,search_count,analytics_topic,analytics_format,analytics_tone,slug,seo_title,short_title,meta_description,og_image")
        .order("created_at", { ascending: false }),
      supabase
        .from("qa_submissions")
        .select("id,question,name,email,answer,status,created_at")
        .order("created_at", { ascending: false }),
      supabase
        .from("qa_comments")
        .select("*")
        .eq("status", "pending")
        .order("created_at"),
      supabase
        .from("qa_searches")
        .select("question,matched_id")
        .order("created_at", { ascending: false })
        .limit(1000),
    ]);
    if (a.error || b.error || c.error || d.error) {
      setNotice("Could not load Q&A management. Please refresh.");
      return;
    }
    setItems(a.data ?? []);
    setSubmissions(b.data ?? []);
    setComments(c.data ?? []);
    setSearches(d.data ?? []);
  }, []);
  useEffect(() => {
    if (allowed) void load();
  }, [allowed, load]);
  const run = async (task: () => Promise<unknown>, success: string) => {
    setBusy(true);
    setNotice("");
    try {
      const outcome = await task();
      setNotice(typeof outcome === "string" ? outcome : success);
      await load();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Request failed");
    } finally {
      setBusy(false);
    }
  };
  const stats = qaStats(searches);
  const [statFilter, setStatFilter] = useState<"unanswered" | "answered" | "all">("unanswered");
  const [statTopic, setStatTopic] = useState("all");
  const statRows = stats.questions.filter(
    (r) =>
      (statTopic === "all" || r.topic === statTopic) &&
      (statFilter === "all" ||
        (statFilter === "unanswered" ? r.unanswered > 0 : r.unanswered === 0)),
  );
  const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);
  if (!allowed)
    return <div className="p-6">Q&A management requires inbox permission.</div>;
  const openLogDraft = async (row: QuestionLogRow) => {
    const saved = row.qa_item_id ? {id:row.qa_item_id} : await qaCall<{id:string}>({action:"save",question:row.text,answer:"",source:"",published:false,group_id:row.group_id});
    const {data,error} = await supabase.from("qa_items").select("id,question,answer,source,published,analytics_topic,analytics_format,analytics_tone,slug,seo_title,short_title,meta_description,og_image").eq("id",saved.id).single();
    if(error) throw new Error("Could not open the linked Q&A.");
    setTitles(metadataFields(data));setClassification(classificationFields(data));setEdit(data.id);setQuestion(data.question);setAnswer(data.answer);setSource(data.source);setPublished(data.published);setTab("library");await load();
  };
  const draft = (q = "") => {
    setTitles({});
    setClassification({analytics_format:"qa"});
    setEdit(undefined);
    setQuestion(q);
    setAnswer("");
    setSource("");
    setPublished(true);
    setTab("library");
  };
  return (
    <div
      lang="en"
      dir="ltr"
      className="mx-auto max-w-6xl p-4 tracking-normal sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl">Q&A management</h2>
        <Button onClick={() => draft()}>
          <Plus className="mr-2 h-4 w-4" />
          New Q&A
        </Button>
      </div>
      {notice && (
        <div
          role="status"
          className="my-4 border border-border bg-secondary p-3 text-sm"
        >
          {notice}
        </div>
      )}
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="my-4 flex h-auto flex-wrap justify-start">
          <TabsTrigger value="questions">
            Questions (
            {submissions.filter((s) => s.status === "pending").length})
          </TabsTrigger>
          <TabsTrigger value="library">Library</TabsTrigger>
          <TabsTrigger value="log">Questions log</TabsTrigger>
          <TabsTrigger value="comments">
            Comments ({comments.length})
          </TabsTrigger>
          <TabsTrigger value="recommendations">Statistics ({stats.unanswered} unanswered)</TabsTrigger>
        </TabsList>
        <TabsContent value="log"><QuestionsLog onDraft={openLogDraft} onBulkDraft={async rows => { for (const row of rows) { if (!row.qa_item_id) await qaCall({action:"save",question:row.text,answer:"",source:"",published:false,group_id:row.group_id}); } await load();setTab("library");setNotice("Selected Q&A drafts are ready for review. Nothing was published."); }} /></TabsContent>
        <TabsContent value="library">
          <div className="grid gap-8 lg:grid-cols-2">
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!completeClassification(classification)) {setNotice("Choose an insight topic, format and tone.");return;}
                void run(async () => {
                  await qaCall({
                    ...metadataFields(titles),
                    action: "save",
                    id: edit,
                    question,
                    answer,
                    source,
                    published,
                    ...classificationFields(classification),
                  });
                  draft();
                }, "Q&A saved.");
              }}
            >
              <h3 className="text-xl">
                {edit ? "Edit Q&A" : "Add a question & answer"}
              </h3>
              <label className="block text-sm">
                Question in English
                <Input
                  required
                  minLength={5}
                  maxLength={500}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  className="mt-1 h-12"
                />
              </label>
              <label className="block text-sm">
                Answer in English
                <Textarea
                  required={published}
                  maxLength={30000}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  className="mt-1 min-h-64"
                />
              </label>
              <label className="block text-sm">
                Sources / references
                <Textarea
                  maxLength={2000}
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  className="mt-1"
                />
              </label>
              <TitleEditor title={question} intro={answer} value={titles} onChange={setTitles} path={`/qa/${items.find(i=>i.id===edit)?.slug || ""}`} />
              <ContentClassification value={classification} onChange={setClassification} text={answer} />
              <label className="flex min-h-12 items-center gap-3 text-sm">
                <Checkbox
                  checked={published}
                  onCheckedChange={(v) => setPublished(v === true)}
                />
                Publish in the public library
              </label>
              <Button
                disabled={busy || !question.trim() || (published && !answer.trim())}
                type="submit"
              >
                {busy ? "Saving…" : published ? "Save Q&A" : "Save draft"}
              </Button>
            </form>
            <section>
              <h3 className="text-xl">Existing answers ({items.length})</h3>
              {items.map((a) => (
                <div
                  key={a.id}
                  className="flex items-start gap-3 border-b border-border py-4"
                >
                  <div className="min-w-0 flex-1">
                    <strong className="text-sm">{a.question}</strong>
                    <div className="text-xs text-muted-foreground">
                      {a.published ? "Published" : "Draft"} ·{" "}
                      {a.search_count ?? 0} matched searches
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label={`Edit ${a.question}`}
                    title="Edit answer"
                    onClick={() => {
                      setTitles(metadataFields(a));
                      setClassification(classificationFields(a));
                      setEdit(a.id);
                      setQuestion(a.question);
                      setAnswer(a.answer);
                      setSource(a.source);
                      setPublished(!!a.published);
                    }}
                  >
                    <Edit3 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </section>
          </div>
        </TabsContent>
        <TabsContent value="questions">
          {(() => {
            const pending = submissions.filter((s) => s.status === "pending");
            const answered = submissions.filter((s) => s.status !== "pending");
            const base = qFilter === "pending" ? pending : qFilter === "answered" ? answered : submissions;
            const term = qSearch.trim().toLowerCase();
            const list = term
              ? base.filter((s) => `${s.name} ${s.email} ${s.question}`.toLowerCase().includes(term))
              : base;
            const when = (d: string) =>
              new Date(d).toLocaleString("he-IL", { dateStyle: "medium", timeStyle: "short" });
            return (
              <div dir="rtl" lang="he" className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                <section className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {([
                      ["pending", `ממתינות למענה (${pending.length})`],
                      ["answered", `נענו (${answered.length})`],
                      ["all", `הכל (${submissions.length})`],
                    ] as const).map(([k, label]) => (
                      <Button key={k} size="sm" variant={qFilter === k ? "default" : "outline"} onClick={() => setQFilter(k)}>
                        {label}
                      </Button>
                    ))}
                  </div>
                  <div className="relative">
                    <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input value={qSearch} onChange={(e) => setQSearch(e.target.value)} placeholder="חיפוש לפי שם, מייל או שאלה" className="h-11 pr-9" />
                  </div>
                  <div className="space-y-2">
                    {list.map((s) => {
                      const active = selected?.id === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setSelected(s);
                            setReply(s.answer ?? "");
                            setReplySource("");
                            setShare(false);
                          }}
                          className={`w-full rounded-lg border p-3 text-right transition-colors ${active ? "border-accent bg-secondary ring-2 ring-accent" : "border-border bg-card hover:bg-secondary/60"}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex min-w-0 items-center gap-2 font-semibold">
                              <User className="h-4 w-4 shrink-0 text-accent" />
                              <span className="truncate">{s.name}</span>
                            </span>
                            <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${s.status === "pending" ? "bg-accent/20 text-foreground" : "bg-primary/10 text-primary"}`}>
                              {s.status === "pending" ? "ממתין" : "נענה"}
                            </span>
                          </div>
                          <p dir="auto" className="mt-1 line-clamp-2 text-sm">{s.question}</p>
                          <p className="mt-1 text-xs text-muted-foreground" dir="ltr">{s.email} · {when(s.created_at)}</p>
                        </button>
                      );
                    })}
                    {!list.length && <p className="p-4 text-sm text-muted-foreground">אין שאלות להצגה.</p>}
                  </div>
                </section>
                {selected ? (
                  <form
                    className="space-y-4 rounded-xl border border-border bg-card p-4 sm:p-6"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void run(async () => {
                        const result = await qaCall<{ email: string }>({
                          action: "answer",
                          id: selected.id,
                          answer: reply,
                          publish: share,
                          source: replySource,
                        });
                        setSelected(null);
                        return result.email === "suppressed"
                          ? "התשובה נשמרה, אך המייל לא נשלח כי הכתובת חסומה לקבלת מיילים."
                          : "התשובה נשמרה ונשלח מייל לשואל.";
                      }, "התשובה נשמרה.");
                    }}
                  >
                    <div className="rounded-lg border border-accent/40 bg-secondary p-4">
                      <p className="text-xs font-semibold text-muted-foreground">פרטי השואל</p>
                      <p className="mt-1 flex items-center gap-2 text-lg font-bold">
                        <User className="h-5 w-5 text-accent" /> {selected.name}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm" dir="ltr">
                        <Mail className="h-4 w-4 text-accent" />
                        <a href={`mailto:${selected.email}`} className="break-all font-medium underline">{selected.email}</a>
                        <Button type="button" size="sm" variant="outline" onClick={() => { void navigator.clipboard.writeText(selected.email); setNotice("כתובת המייל הועתקה."); }}>
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                      <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" /> נשלח: {when(selected.created_at)}
                      </p>
                      <p className="mt-1 text-sm">סטטוס: <strong>{selected.status === "pending" ? "ממתין למענה" : "נענה"}</strong></p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground">השאלה</p>
                      <h3 dir="auto" className="mt-1 whitespace-pre-wrap break-words text-xl">{selected.question}</h3>
                    </div>
                    <label className="block text-sm font-medium">
                      {selected.status === "pending" ? "התשובה שלך" : "התשובה שנשלחה"}
                      <Textarea dir="auto" required value={reply} readOnly={selected.status !== "pending"} onChange={(e) => setReply(e.target.value)} maxLength={30000} className="mt-1 min-h-64" />
                    </label>
                    {selected.status === "pending" && (
                      <>
                        <label className="block text-sm font-medium">
                          מקורות (לא חובה)
                          <Textarea dir="auto" value={replySource} onChange={(e) => setReplySource(e.target.value)} maxLength={2000} className="mt-1" />
                        </label>
                        <label className="flex min-h-12 items-center gap-3 text-sm">
                          <Checkbox checked={share} onCheckedChange={(v) => setShare(v === true)} />
                          לפרסם גם בספריית השו"ת הציבורית (ללא שם ומייל השואל)
                        </label>
                      </>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <Button disabled={busy || !reply.trim()} type="submit">
                        <Send className="ml-2 h-4 w-4" />
                        {busy ? "שומר…" : selected.status === "pending" ? "שמור תשובה ושלח מייל לשואל" : "שלח שוב את המייל"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={busy}
                        onClick={() => {
                          if (!window.confirm("למחוק את השאלה הזו לצמיתות?")) return;
                          const id = selected.id;
                          void run(async () => {
                            await qaCall({ action: "delete_submission", id });
                            setSelected(null);
                          }, "השאלה נמחקה.");
                        }}
                      >
                        <Trash2 className="ml-2 h-4 w-4" /> מחק (ספאם)
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="flex min-h-48 items-center justify-center rounded-xl border border-dashed border-border p-6 text-center text-muted-foreground">
                    בחר שאלה מהרשימה כדי לראות את פרטי השואל ולענות.
                  </div>
                )}
              </div>
            );
          })()}
        </TabsContent>
        <TabsContent value="comments">
          {comments.map((c) => (
            <div key={c.id} className="border-b border-border py-4">
              <strong>{c.name}</strong>
              <p className="text-xs text-muted-foreground">
                {items.find((a) => a.id === c.item_id)?.question ??
                  "Q&A discussion"}
                {c.parent_id ? " · Reply" : ""}
              </p>
              <div className="whitespace-pre-wrap break-words text-sm">
                {c.body}
              </div>
              <div className="mt-3 flex gap-2">
                <Button
                  disabled={busy}
                  onClick={() =>
                    void run(
                      () =>
                        qaCall({
                          action: "moderate",
                          id: c.id,
                          status: "approved",
                        }),
                      "Comment approved.",
                    )
                  }
                >
                  <Check className="mr-2 h-4 w-4" />
                  Approve
                </Button>
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() =>
                    void run(
                      () =>
                        qaCall({
                          action: "moderate",
                          id: c.id,
                          status: "rejected",
                        }),
                      "Comment rejected.",
                    )
                  }
                >
                  <X className="mr-2 h-4 w-4" />
                  Reject
                </Button>
              </div>
            </div>
          ))}
          {!comments.length && <p>No comments are awaiting approval.</p>}
        </TabsContent>
        <TabsContent value="recommendations" className="space-y-6">
          <div>
            <h3 className="flex items-center gap-2 text-xl">
              <Lightbulb className="h-5 w-5 text-accent" />
              What visitors are asking
            </h3>
            <p className="text-sm text-muted-foreground">
              Based on the latest 1,000 searches in the question box.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: "Total searches", value: stats.total, tone: "text-foreground" },
              { label: `Found an answer (${pct(stats.answered, stats.total)}%)`, value: stats.answered, tone: "text-emerald-700" },
              { label: `No answer yet (${pct(stats.unanswered, stats.total)}%)`, value: stats.unanswered, tone: "text-amber-700" },
            ].map((k) => (
              <div key={k.label} className="rounded-lg border border-border bg-card p-4 shadow-soft">
                <div className={`text-3xl font-semibold ${k.tone}`}>{k.value}</div>
                <div className="text-sm text-muted-foreground">{k.label}</div>
              </div>
            ))}
          </div>
          <div className="rounded-lg border border-border bg-card p-4 shadow-soft">
            <h4 className="mb-3 font-semibold">Topics</h4>
            <div className="space-y-3">
              {stats.topics.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setStatTopic(statTopic === t.id ? "all" : t.id)}
                  className={`block w-full rounded-md p-2 text-left transition hover:bg-secondary ${statTopic === t.id ? "bg-secondary ring-1 ring-accent" : ""}`}
                >
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium">{t.label}</span>
                    <span className="text-muted-foreground">
                      {t.total} searches · {t.unanswered} unanswered
                    </span>
                  </div>
                  <div className="flex h-3 overflow-hidden rounded-full bg-muted">
                    <div className="bg-emerald-600" style={{ width: `${pct(t.total - t.unanswered, stats.total)}%` }} />
                    <div className="bg-amber-500" style={{ width: `${pct(t.unanswered, stats.total)}%` }} />
                  </div>
                </button>
              ))}
              {!stats.topics.length && <p className="text-sm">No searches yet.</p>}
            </div>
            <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-600" />Has an answer</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-500" />No answer</span>
            </div>
          </div>
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              {(["unanswered", "answered", "all"] as const).map((f) => (
                <Button key={f} size="sm" variant={statFilter === f ? "default" : "outline"} onClick={() => setStatFilter(f)}>
                  {f === "unanswered" ? "No answer" : f === "answered" ? "Has an answer" : "All"}
                </Button>
              ))}
              {statTopic !== "all" && (
                <Button size="sm" variant="ghost" onClick={() => setStatTopic("all")}>
                  <X className="mr-1 h-4 w-4" />
                  {stats.topics.find((t) => t.id === statTopic)?.label}
                </Button>
              )}
            </div>
            {statRows.slice(0, 50).map((r) => (
              <div key={r.question} className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3">
                <div className="min-w-0 flex-1">
                  <strong className="text-sm" dir="auto">{r.question}</strong>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className={`rounded-full px-2 py-0.5 font-medium ${r.unanswered ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"}`}>
                      {r.unanswered ? "No answer" : "Has an answer"}
                    </span>
                    <span>Asked {r.count}×</span>
                    <span>· {stats.topics.find((t) => t.id === r.topic)?.label}</span>
                  </div>
                </div>
                {r.unanswered > 0 && (
                  <Button variant="outline" size="sm" onClick={() => draft(r.question)}>
                    Write an answer
                  </Button>
                )}
              </div>
            ))}
            {!statRows.length && <p className="py-4 text-sm">No questions in this view.</p>}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
