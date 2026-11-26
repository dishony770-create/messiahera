import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BookOpen, ArrowRight, Loader2, Mail, CheckCircle2 } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QuestionBox } from "@/components/qa/QuestionBox";
import { Discussion } from "@/components/qa/Discussion";
import { supabase } from "@/integrations/supabase/client";
import { qaCall, type QaItem } from "@/lib/qa";
export default function Qa() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const id = params.get("id");
  const submission = params.get("submission");
  const token = params.get("token");
  const [item, setItem] = useState<QaItem | null>(null);
  const [archive, setArchive] = useState<QaItem[]>([]);
  const [offset, setOffset] = useState(0);
  const [more, setMore] = useState(false);
  const [busy, setBusy] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const generation = useRef(0);
  const answerRef = useRef<HTMLDivElement>(null);
  const revealAnswer = () => {
    const target = answerRef.current;
    if (!target) return;
    target.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      block: "start",
    });
    target.focus({ preventScroll: true });
  };
  useEffect(() => {
    let active = true;
    supabase
      .from("qa_items")
      .select("id,question,answer,source,source_path")
      .eq("published", true)
      .order("created_at", { ascending: false })
      .range(offset, offset + 11)
      .then(({ data, error }) => {
        if (active) {
          if (error) setError("The library could not be loaded.");
          else {
            setArchive((previous) =>
              offset ? [...previous, ...(data ?? [])] : (data ?? []),
            );
            setMore(data?.length === 12);
          }
        }
      });
    return () => {
      active = false;
    };
  }, [offset]);
  useEffect(() => {
    const run = ++generation.current;
    setItem(null);
    setError("");
    setNotice("");
    setSearched(false);
    if (!q && !id && !submission) return;
    setBusy(true);
    const load = async () => {
      try {
        if (submission && token) {
          const a = await qaCall<{
            question: string;
            answer: string | null;
            status: string;
          }>({ action: "private", id: submission, token });
          if (run === generation.current) {
            setItem(
              a.answer
                ? {
                    id: "private",
                    question: a.question,
                    answer: a.answer,
                    source: "Site rabbi",
                  }
                : null,
            );
            if (!a.answer) setNotice("Your question is waiting for an answer.");
          }
        } else if (id) {
          const r = await supabase
            .from("qa_items")
            .select("id,question,answer,source,source_path")
            .eq("id", id)
            .eq("published", true)
            .maybeSingle();
          if (r.error) throw r.error;
          if (run === generation.current) {
            setItem(r.data);
            if (!r.data) setError("This answer is not available.");
          }
        } else {
          const r = await qaCall<{ item: QaItem | null }>({
            action: "search",
            question: q,
          });
          if (run === generation.current) {
            setItem(r.item);
            setSearched(true);
    setSubmitted(false);
          }
        }
      } catch (e) {
        if (run === generation.current)
          setError(
            e instanceof Error ? e.message : "Search could not be completed.",
          );
      } finally {
        if (run === generation.current) setBusy(false);
      }
    };
    void load();
    return () => {
      generation.current++;
    };
  }, [q, id, submission, token]);
  useEffect(() => {
    if (busy || (!q && !id && !submission) || (!item && !searched && !error && !notice)) return;
    const frame = requestAnimationFrame(revealAnswer);
    return () => cancelAnimationFrame(frame);
  }, [busy, item, searched, error, notice, q, id, submission]);
  return (
    <Layout>
      <Seo
        title="Ask the Rabbi — Noahide Questions & Answers"
        description="Find answers about the Noahide Laws, Moshiach and faith. Explore the Q&A library, join the discussion or send your question to the site rabbi."
        canonicalPath="/qa"
        noindex={!!submission}
      />
      <div
        lang="en"
        dir="ltr"
        className="container py-8 tracking-normal sm:py-12"
      >
        <header className="mx-auto max-w-3xl text-center">
          <span className="text-sm text-accent">QUESTIONS & ANSWERS</span>
          <h1 className="mt-3 text-3xl tracking-normal sm:text-5xl">
            Ask. Learn. Connect.
          </h1>
          <p className="text-base text-muted-foreground">
            The Noahide Laws, Moshiach & a life of faith.
          </p>
        </header>
        <QuestionBox
          initial={q}
          busy={busy}
          onAsk={(question) => {
            if (question === q) revealAnswer();
            else setParams({ q: question });
          }}
        />
        <div ref={answerRef} tabIndex={-1} aria-label="Question and answer" className="mx-auto mt-8 max-w-3xl scroll-mt-28 focus:outline-none">
          {busy && (
            <div
              role="status"
              className="flex items-center gap-3 py-8 text-muted-foreground"
            >
              <Loader2 className="h-5 w-5 animate-spin" />
              Finding an answer…
            </div>
          )}
          {error && (
            <p
              role="alert"
              className="border-l-2 border-destructive bg-card p-4 text-sm"
            >
              {error}
            </p>
          )}
          {item && (
            <article className="border-t border-accent/40 pt-6">
              <span className="text-xs text-accent">
                {item.id === "private"
                  ? "PRIVATE ANSWER"
                  : "FROM THE Q&A LIBRARY"}
              </span>
              <h2 className="mt-3 text-2xl tracking-normal sm:text-3xl">
                {item.question}
              </h2>
              <div className="whitespace-pre-wrap break-words text-base leading-8">
                {item.answer}
              </div>
              {item.source && (
                <p className="mt-5 text-sm text-muted-foreground">
                  Source: {item.source}
                </p>
              )}
              {item.source_path && (
                <Button variant="outline" asChild className="mt-3">
                  <Link to={item.source_path}>
                    <BookOpen className="mr-2 h-4 w-4" />
                    Read more
                  </Link>
                </Button>
              )}
              {item.id !== "private" && <Discussion itemId={item.id} />}
            </article>
          )}
          {!busy && !item && q && (searched || error) && (
            <section className="border-t border-accent/30 pt-6">
              <h2 className="text-2xl">Ask the site rabbi</h2>
              <p className="text-sm text-muted-foreground">
                {searched
                  ? "We haven’t found an existing answer to your question."
                  : "You can send your question to the rabbi instead."}
              </p>
              <blockquote className="my-4 border-l-2 border-accent pl-4 text-base">
                {q}
              </blockquote>
              {submitted ? (
                <div role="status" className="border border-accent bg-card p-6 text-center">
                  <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-accent" aria-hidden="true" />
                  <p className="mb-1 text-lg font-semibold">Your question has been sent</p>
                  <p className="text-sm text-muted-foreground">
                    A confirmation email is on its way. We will email you again when the rabbi answers.
                  </p>
                </div>
              ) : (
              <form
                className="space-y-4"
                onSubmit={async (e) => {
                  e.preventDefault();
                  setSending(true);
                  try {
                    await qaCall({
                      action: "submit",
                      question: q,
                      name,
                      email,
                    });
                    setSubmitted(true);
                    setName("");
                    setEmail("");
                    setNotice("");
                  } catch (err) {
                    setNotice(
                      err instanceof Error
                        ? err.message
                        : "Could not send question.",
                    );
                  } finally {
                    setSending(false);
                  }
                }}
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="text-sm">
                    Your name
                    <Input
                      required
                      maxLength={100}
                      className="mt-1 h-12"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="name"
                    />
                  </label>
                  <label className="text-sm">
                    Your email
                    <Input
                      required
                      type="email"
                      maxLength={254}
                      className="mt-1 h-12"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                    />
                  </label>
                </div>
                <p className="text-xs text-muted-foreground">
                  Your contact details remain private. Search questions may be
                  reviewed to improve the library.
                </p>
                <Button
                  disabled={sending}
                  type="submit"
                >
                  <Mail className="mr-2 h-4 w-4" />
                  {sending ? "Sending…" : "Send question to the rabbi"}
                </Button>
              </form>
              )}
            </section>
          )}
          {notice && (
            <div role="status" className="mt-4 bg-secondary p-4 text-sm">
              {notice}
            </div>
          )}
          <section className="mt-12 border-t border-border pt-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="mb-0 text-2xl">Explore the Q&A</h2>
              <BookOpen className="h-5 w-5 text-accent" />
            </div>
            {archive.map((a) => (
              <Link
                key={a.id}
                to={`/qa?id=${a.id}`}
                onClick={() => { if (id === a.id) revealAnswer(); }}
                className="flex min-h-16 items-center justify-between gap-4 border-b border-border py-4 text-base hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span>{a.question}</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </Link>
            ))}
            {!archive.length && (
              <p className="text-sm text-muted-foreground">
                New answers will appear here as they are published.
              </p>
            )}
            {more && (
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => setOffset((o) => o + 12)}
              >
                More questions
              </Button>
            )}
          </section>
        </div>
      </div>
    </Layout>
  );
}
