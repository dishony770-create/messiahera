import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { BookOpen, ArrowRight, ArrowLeft, Loader2, Mail, CheckCircle2 } from "lucide-react";
import { QA_TOPICS, topicOf } from "@/lib/qa-stats";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QuestionBox } from "@/components/qa/QuestionBox";
import { Section, Button as BrandButton } from "@/components/brand";
import { Discussion } from "@/components/qa/Discussion";
import { QaLeadCapture, ShareAnswer, AnswerText } from "@/components/qa/QaLeadCapture";
import { supabase } from "@/integrations/supabase/client";
import { qaCall, qaPath, relatedQuestions, type QaItem } from "@/lib/qa";
import { deepenLinks } from "@/lib/internal-links";
import { useAllArticles } from "@/hooks/use-all-articles";
export default function Qa() {
  const [params, setParams] = useSearchParams();
  const { slug } = useParams();
  const navigate = useNavigate();
  const q = slug ? "" : params.get("q") ?? "";
  const searchSource = params.get("source") === "popular_chip" ? "popular_chip" : "geula_ai";
  const id = params.get("id");
  const submission = params.get("submission");
  const token = params.get("token");
  const [item, setItem] = useState<QaItem | null>(null);
  const [archive, setArchive] = useState<QaItem[]>([]);
  const { all: allArticles } = useAllArticles();
  const [busy, setBusy] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [showAll, setShowAll] = useState(false);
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
      .select("id,slug,question,answer,source,source_path,seo_title,short_title,meta_description,og_image")
      .eq("published", true)
      .order("created_at", { ascending: false })
      .range(0, 499)
      .then(({ data, error }) => {
        if (active) {
          if (error) setError("The library could not be loaded.");
          else {
            setArchive(data ?? []);
          }
        }
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    const run = ++generation.current;
    setItem(null);
    setError("");
    setNotice("");
    setSearched(false);
    if (!q && !id && !submission && !slug) return;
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
        } else if (slug || id) {
          const base = supabase
            .from("qa_items")
            .select("id,slug,question,answer,source,source_path,seo_title,short_title,meta_description,og_image");
          const r = await (slug ? base.eq("slug", slug) : base.eq("id", id))
            .eq("published", true)
            .maybeSingle();
          if (r.error) throw r.error;
          if (run === generation.current) {
            if (!slug && r.data?.slug) {
              navigate(qaPath(r.data), { replace: true });
              return;
            }
            setItem(r.data);
            if (!r.data) setError("This answer is not available.");
          }
        } else {
          const r = await qaCall<{ item: QaItem | null }>({
            action: "search",
            question: q,
            source: searchSource,
          });
          if (run === generation.current) {
            if (r.item?.slug) {
              navigate(qaPath(r.item));
              return;
            }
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
  }, [q, id, submission, token, slug, navigate, searchSource]);
  useEffect(() => {
    if (busy || (!q && !id && !submission && !slug) || (!item && !searched && !error && !notice)) return;
    const frame = requestAnimationFrame(revealAnswer);
    return () => cancelAnimationFrame(frame);
  }, [busy, item, searched, error, notice, q, id, submission, slug]);
  const topic = params.get("topic") ?? "all";
  const topicLabel = (t: string) => QA_TOPICS.find((x) => x.id === t)?.label ?? "Other";
  const usedTopics = [...new Set(archive.map((a) => topicOf(a.question)))].sort(
    (a, b) => (a === "other" ? 1 : b === "other" ? -1 : QA_TOPICS.findIndex((t) => t.id === a) - QA_TOPICS.findIndex((t) => t.id === b)),
  );
  const filtered = archive.filter((a) => topic === "all" || topicOf(a.question) === topic);
  const related = item && item.id !== "private" ? relatedQuestions(item, archive, topicOf) : [];
  const isItemPage = !!slug && !!item && item.id !== "private";
  const itemTopic = item ? topicOf(item.question) : "other";
  const deepen = item && item.id !== "private" ? deepenLinks(item, allArticles) : [];
  const shortAnswer = item ? item.answer.replace(/\s+/g, " ").trim() : "";
  const QCard = ({ a }: { a: QaItem }) => (
    <Link
      to={qaPath(a)}
      onClick={() => { if (slug && slug === a.slug) revealAnswer(); }}
      className="group flex h-full items-center gap-4 rounded-[18px] border border-border bg-card px-5 py-4 shadow-card transition-all duration-200 hover:-translate-y-[3px] hover:border-primary/35 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <span aria-hidden="true" className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-[13px] bg-tint-sky font-serif text-xl font-bold text-sky-deep group-even:bg-tint-purple group-even:text-primary">?</span>
      <span className="min-w-0 flex-1">
        <span className="block line-clamp-2 text-[15px] font-semibold leading-snug text-foreground">{a.short_title?.trim() || a.question}</span>
        <span className="mt-0.5 block text-xs text-muted-foreground">{topicLabel(topicOf(a.question))}</span>
      </span>
      <span aria-hidden="true" className="shrink-0 text-primary transition-transform group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0">
        <ArrowRight className="h-4 w-4" />
      </span>
    </Link>
  );
  return (
    <Layout>
      {isItemPage ? (
        <Seo
          title={item.seo_title?.trim() || item.question}
          image={item.og_image || undefined}
          description={item.meta_description?.trim() || shortAnswer.slice(0,150)}
          canonicalPath={`/qa/${slug}`}
          type="article"
          jsonLd={{
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://messiahera.com/" },
              { "@type": "ListItem", position: 2, name: "Q&A", item: "https://messiahera.com/qa" },
              { "@type": "ListItem", position: 3, name: topicLabel(itemTopic), item: `https://messiahera.com/qa?topic=${itemTopic}` },
              { "@type": "ListItem", position: 4, name: item.question, item: `https://messiahera.com/qa/${slug}` },
            ],
          }}
        />
      ) : (
        <Seo
          title="Ask the Rabbi — Noahide Questions & Answers"
          description="Find answers about the Noahide Laws, Moshiach and faith. Explore the Q&A library, join the discussion or send your question to the site rabbi."
          canonicalPath="/qa"
          noindex={!!submission || (!!slug && !!error)}
        />
      )}
      <div
        lang="en"
        dir="ltr"
        className="tracking-normal"
      >
        {slug && (
          <nav aria-label="Breadcrumb" className="mx-auto max-w-3xl px-5 pt-8 text-sm text-muted-foreground">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <li><Link to="/" className="hover:text-accent hover:underline">Home</Link></li>
              <li aria-hidden="true">›</li>
              <li><Link to="/qa" className="hover:text-accent hover:underline">Q&A</Link></li>
              {item && item.id !== "private" && (
                <>
                  <li aria-hidden="true">›</li>
                  <li><Link to={`/qa?topic=${itemTopic}`} className="hover:text-accent hover:underline">{topicLabel(itemTopic)}</Link></li>
                  <li aria-hidden="true">›</li>
                  <li aria-current="page" className="line-clamp-1 text-foreground">{item.short_title?.trim() || item.question}</li>
                </>
              )}
            </ol>
          </nav>
        )}
        {!slug && (<div className="bg-hero-glow pb-10 pt-12 md:pb-16 md:pt-20"><div className="mx-auto max-w-[1080px] px-5">
        <header className="reveal-up mx-auto max-w-3xl text-center">
          <span className="mb-5 inline-block rounded-full border border-border bg-card px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-purple-deep shadow-card">Questions & Answers</span>
          {slug ? (
            <p className="font-serif text-4xl font-bold leading-[1.05] md:text-6xl lg:text-7xl">Ask. Learn. <em className="bg-brand bg-clip-text text-transparent">Connect.</em></p>
          ) : (
            <h1 className="font-serif text-4xl font-bold leading-[1.05] md:text-6xl lg:text-7xl">
              Ask. Learn. <em className="bg-brand bg-clip-text text-transparent">Connect.</em>
            </h1>
          )}
          <p className="mt-4 text-base text-muted-foreground md:text-xl">
            The Noahide Laws, Moshiach & a life of faith.
          </p>
        </header>
        <QuestionBox
          initial={q}
          busy={busy}
          onAsk={(question, source) => {
            if (question === q) revealAnswer();
            else setParams({ q: question, source });
          }}
        />
        </div></div>)}
        <div className="mx-auto max-w-[1080px] px-5 pb-14 md:pb-24">
        <div ref={answerRef} tabIndex={-1} aria-label="Question and answer" className={`mx-auto max-w-3xl scroll-mt-28 focus:outline-none ${slug ? "mt-6" : "mt-8"}`}>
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
            <article>
              {id && !slug && (
                <Link to="/qa" className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-accent hover:underline">
                  <ArrowLeft className="h-4 w-4" /> All questions
                </Link>
              )}
              {slug ? (
                <header className="reveal-up">
                  <Link to={`/qa?topic=${itemTopic}`} className="eyebrow mb-4 inline-flex min-h-11 items-center rounded-full border border-border bg-card px-4 shadow-card hover:border-primary/40">{topicLabel(itemTopic)}</Link>
                  <h1 className="text-balance font-serif text-3xl font-bold leading-[1.1] md:text-5xl">{item.question}</h1>
                </header>
              ) : (
              <header className="rounded-2xl bg-primary p-6 text-primary-foreground sm:rounded-[20px] sm:p-8">
                <span className="mb-3 inline-block rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-semibold">
                  {item.id === "private" ? "PRIVATE ANSWER" : "FROM THE Q&A LIBRARY"}
                </span>
                {slug ? (
                  <h1 className="mb-0 text-2xl font-bold tracking-normal text-primary-foreground sm:text-3xl">
                    {item.question}
                  </h1>
                ) : (
                  <h2 className="mb-0 text-2xl font-bold tracking-normal text-primary-foreground sm:text-3xl">
                    {item.question}
                  </h2>
                )}
              </header>
              )}
              <section className={slug ? "card-brand mt-8 rounded-3xl p-6 sm:p-10 [&_p]:max-w-[68ch] [&_p]:text-base [&_p]:leading-8 md:[&_p]:text-lg" : "relative mt-4 rounded-2xl border border-border bg-card p-6 shadow-soft before:absolute before:bottom-6 before:left-0 before:top-6 before:w-[5px] before:rounded-r before:bg-accent sm:rounded-[20px] sm:p-8"}>
                <span className="mb-3 inline-block rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">Answer</span>
                <AnswerText text={item.answer} slug={item.slug ?? undefined} />
                {(item.source || item.source_path) && (
                  <div className="mt-5 rounded-xl border border-dashed border-border bg-background p-4 text-sm text-muted-foreground">
                    {item.source && <p className="mb-0">Source: {item.source}</p>}
                    {item.source_path && (
                      <Button variant="outline" asChild className="mt-3">
                        <Link to={item.source_path}>
                          <BookOpen className="mr-2 h-4 w-4" />
                          Read more
                        </Link>
                      </Button>
                    )}
                  </div>
                )}
              </section>
              {deepen.length > 0 && (
                <section aria-labelledby="deepen-heading" className="card-brand mt-8 rounded-3xl p-6 sm:p-8">
                  <p className="eyebrow">Keep learning</p>
                  <h2 id="deepen-heading" className="mt-2 font-serif text-2xl md:text-3xl">Deepen your understanding</h2>
                  <ul className="mt-5 grid gap-2">
                    {deepen.map((d) => (
                      <li key={d.href}>
                        <Link
                          to={d.href}
                          className="flex min-h-11 items-center justify-between gap-3 rounded-2xl border border-border bg-background px-4 py-3 text-start transition-colors hover:border-primary/40 hover:text-primary"
                        >
                          <span>
                            <span className="block text-xs font-semibold uppercase tracking-[0.2em] text-primary">{d.kind === "guide" ? "Guide" : "Article"}</span>
                            <span className="mt-0.5 block font-medium">{d.title}</span>
                          </span>
                          <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {item.id !== "private" && (
                <>
                  <ShareAnswer question={item.question} path={item.slug ? `/qa/${item.slug}` : "/qa"} />
                  <QaLeadCapture />
                </>
              )}
              {item.id !== "private" && (
                <div className="card-brand card-alt mt-8 rounded-3xl p-6 sm:p-8">
                  <Discussion itemId={item.id} />
                </div>
              )}
              {related.length > 0 && (
                <section className="mt-10">
                  <h2 className="mb-4 font-serif text-2xl md:text-3xl">More questions</h2>
                  <div className="grid gap-3">
                    {related.map((a) => <QCard key={a.id} a={a} />)}
                  </div>
                </section>
              )}
            </article>
          )}
          {!busy && !item && q && (searched || error) && (
            <section className="mt-2 overflow-hidden rounded-3xl border border-accent/25 bg-card shadow-soft animate-fade-in motion-reduce:animate-none">
              <div className="bg-[hsl(var(--accent-tint))] px-6 py-6 sm:px-8">
                <div className="flex items-start gap-4">
                  <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent text-accent-foreground shadow-soft">
                    <Mail className="h-6 w-6" />
                  </span>
                  <div>
                    <h2 className="mb-1 text-2xl">Ask the site rabbi</h2>
                    <p className="mb-0 text-sm text-muted-foreground">
                      {searched
                        ? "We haven’t found an existing answer to your question."
                        : "You can send your question to the rabbi instead."}
                    </p>
                  </div>
                </div>
                <blockquote className="mb-0 mt-5 rounded-2xl border border-accent/20 bg-card px-5 py-4 text-base shadow-soft">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-accent">Your question</span>
                  {q}
                </blockquote>
              </div>
              <div className="px-6 py-6 sm:px-8">
              {submitted ? (
                <div role="status" className="rounded-2xl bg-[hsl(var(--accent-tint))] p-8 text-center animate-scale-in motion-reduce:animate-none">
                  <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-accent" aria-hidden="true" />
                  <p className="mb-1 text-lg font-semibold">Your question has been sent</p>
                  <p className="mb-0 text-sm text-muted-foreground">
                    The rabbi will review it, and we will email you as soon as the answer is ready.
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
                    window.__lovableEvents?.track?.("project.question_submitted", { placement: "no_answer" });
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
                  <label className="text-sm font-medium">
                    Your name
                    <Input
                      required
                      maxLength={100}
                      className="mt-1.5 h-12 rounded-xl bg-background focus-visible:ring-accent"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="name"
                    />
                  </label>
                  <label className="text-sm font-medium">
                    Your email
                    <Input
                      required
                      type="email"
                      maxLength={254}
                      className="mt-1.5 h-12 rounded-xl bg-background focus-visible:ring-accent"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                    />
                  </label>
                </div>
                <p className="text-xs text-muted-foreground">
                  🔒 Your contact details remain private. Search questions may be
                  reviewed to improve the library.
                </p>
                <Button
                  disabled={sending}
                  type="submit"
                  className="h-12 w-full rounded-full bg-accent px-8 text-accent-foreground hover:-translate-y-0.5 hover:bg-accent/90 sm:w-auto"
                >
                  <Mail className="mr-2 h-4 w-4" />
                  {sending ? "Sending…" : "Send question to the rabbi"}
                </Button>
              </form>
              )}
              </div>
            </section>
          )}
          {notice && (
            <div role="status" className="mt-4 bg-secondary p-4 text-sm">
              {notice}
            </div>
          )}
          {!id && !submission && (
          <section className="relative left-1/2 mt-12 w-[min(1040px,calc(100vw-2.5rem))] -translate-x-1/2" aria-labelledby="qa-explore">
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <h2 id="qa-explore" className="mb-0 font-serif text-3xl font-semibold md:text-[2.6rem]">Explore the Q&A</h2>
              <span className="text-sm text-muted-foreground">{filtered.length} questions</span>
            </div>
            {usedTopics.length > 1 && (
              <div role="group" aria-label="Filter by topic" className="-mx-5 mb-5 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {["all", ...usedTopics].map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={topic === t}
                    onClick={() => setParams((prev) => { const n = new URLSearchParams(prev); if (t === "all") n.delete("topic"); else n.set("topic", t); return n; }, { replace: true })}
                    className="min-h-11 shrink-0 rounded-full border border-border bg-card px-5 text-sm font-medium text-muted-foreground transition-all hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring aria-pressed:border-transparent aria-pressed:bg-brand aria-pressed:text-white aria-pressed:shadow-card-hover"
                  >
                    {t === "all" ? "All" : topicLabel(t)}
                  </button>
                ))}
              </div>
            )}
            <div className="grid gap-[0.9rem] md:grid-cols-2">
              {(showAll ? filtered : filtered.slice(0, 8)).map((a) => <QCard key={a.id} a={a} />)}
            </div>
            {filtered.length > 8 && (
              <div className="mt-7 text-center">
                <button type="button" onClick={() => setShowAll((v) => !v)} className="inline-flex min-h-12 items-center rounded-full border border-border bg-card px-8 font-semibold transition-all hover:-translate-y-0.5 hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
                  {showAll ? "Show fewer" : `Show all ${filtered.length} questions`}
                </button>
              </div>
            )}
            {!archive.length && (
              <p className="text-sm text-muted-foreground">
                New answers will appear here as they are published.
              </p>
            )}
          </section>
          )}
        </div>
        </div>
        {slug && (
          <Section tone="band" aria-labelledby="qa-ask-band">
            <div className="mx-auto max-w-3xl text-center">
              <h2 id="qa-ask-band" className="font-serif text-3xl text-white md:text-5xl">Ask the site rabbi</h2>
              <BrandButton asChild variant="cta" className="mt-8">
                <Link to="/qa">Ask it here <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              </BrandButton>
            </div>
          </Section>
        )}
      </div>
    </Layout>
  );
}
