import { useCallback, useEffect, useState } from "react";
import { Plus, Check, X, Edit3, Lightbulb } from "lucide-react";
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
  const [tab, setTab] = useState("library");
  const [edit, setEdit] = useState<string | undefined>();
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [source, setSource] = useState("");
  const [published, setPublished] = useState(true);
  const [selected, setSelected] = useState<QaSubmission | null>(null);
  const [reply, setReply] = useState("");
  const [replySource, setReplySource] = useState("");
  const [share, setShare] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const load = useCallback(async () => {
    const [a, b, c, d] = await Promise.all([
      supabase
        .from("qa_items")
        .select("id,question,answer,source,published,search_count")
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
  const recommended = Object.values(
    searches.reduce<
      Record<string, { question: string; count: number; unanswered: number }>
    >((all, s) => {
      const key = s.question.trim().toLowerCase();
      const row = all[key] ?? { question: s.question, count: 0, unanswered: 0 };
      row.count++;
      if (!s.matched_id) row.unanswered++;
      all[key] = row;
      return all;
    }, {}),
  )
    .sort((a, b) => b.unanswered - a.unanswered || b.count - a.count)
    .slice(0, 20);
  if (!allowed)
    return <div className="p-6">Q&A management requires inbox permission.</div>;
  const draft = (q = "") => {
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
          <TabsTrigger value="library">Library</TabsTrigger>
          <TabsTrigger value="questions">
            Questions (
            {submissions.filter((s) => s.status === "pending").length})
          </TabsTrigger>
          <TabsTrigger value="comments">
            Comments ({comments.length})
          </TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
        </TabsList>
        <TabsContent value="library">
          <div className="grid gap-8 lg:grid-cols-2">
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                void run(async () => {
                  await qaCall({
                    action: "save",
                    id: edit,
                    question,
                    answer,
                    source,
                    published,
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
                  required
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
              <label className="flex min-h-12 items-center gap-3 text-sm">
                <Checkbox
                  checked={published}
                  onCheckedChange={(v) => setPublished(v === true)}
                />
                Publish in the public library
              </label>
              <Button
                disabled={busy || !question.trim() || !answer.trim()}
                type="submit"
              >
                {busy ? "Saving…" : "Save Q&A"}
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
          <div className="grid gap-8 lg:grid-cols-2">
            <section>
              {submissions.map((s) => (
                <Button
                  key={s.id}
                  variant="ghost"
                  onClick={() => {
                    setSelected(s);
                    setReply(s.answer ?? "");
                    setReplySource("");
                    setShare(false);
                  }}
                  className="flex h-auto w-full flex-col items-start whitespace-normal border-b border-border py-4 text-left"
                >
                  <span>{s.question}</span>
                  <span className="text-xs text-muted-foreground">
                    {s.status} · {s.name} ·{" "}
                    {new Date(s.created_at).toLocaleDateString("en")}
                  </span>
                </Button>
              ))}
              {!submissions.length && (
                <p>No questions have been submitted yet.</p>
              )}
            </section>
            {selected && (
              <form
                className="space-y-4"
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
                      ? "Answer saved. Email was not sent because this recipient is suppressed."
                      : "Answer saved and email notification sent.";
                  }, "Answer saved and notification requested.");
                }}
              >
                <h3 className="text-xl">{selected.question}</h3>
                <p className="break-words text-sm">
                  {selected.name} · {selected.email}
                </p>
                <label className="block text-sm">
                  Your answer
                  <Textarea
                    required
                    value={reply}
                    readOnly={selected.status === "answered"}
                    onChange={(e) => setReply(e.target.value)}
                    maxLength={30000}
                    className="mt-1 min-h-64"
                  />
                </label>
                {selected.status === "pending" && (
                  <>
                    <label className="block text-sm">
                      Sources
                      <Textarea
                        value={replySource}
                        onChange={(e) => setReplySource(e.target.value)}
                        maxLength={2000}
                      />
                    </label>
                    <label className="flex min-h-12 items-center gap-3 text-sm">
                      <Checkbox
                        checked={share}
                        onCheckedChange={(v) => setShare(v === true)}
                      />
                      Also publish this answer publicly (without contact
                      details)
                    </label>
                  </>
                )}
                <Button disabled={busy} type="submit">
                  {busy
                    ? "Saving…"
                    : selected.status === "answered"
                      ? "Retry email notification"
                      : "Save answer & notify by email"}
                </Button>
              </form>
            )}
          </div>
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
        <TabsContent value="recommendations">
          <h3 className="flex items-center gap-2 text-xl">
            <Lightbulb className="h-5 w-5 text-accent" />
            What visitors are asking
          </h3>
          <p className="text-sm text-muted-foreground">
            Based on the latest 1,000 searches. Questions without an existing
            match are prioritized.
          </p>
          {recommended.map((r) => (
            <div
              key={r.question}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-4"
            >
              <div className="min-w-0 flex-1">
                <strong className="text-sm">{r.question}</strong>
                <div className="text-xs text-muted-foreground">
                  {r.count} searches · {r.unanswered} without an answer
                </div>
              </div>
              <Button variant="outline" onClick={() => draft(r.question)}>
                Write an answer
              </Button>
            </div>
          ))}
          {!recommended.length && (
            <p>Recommendations will appear as visitors ask questions.</p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
