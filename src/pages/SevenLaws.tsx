import { usePagesSeo } from "@/hooks/use-page-seo";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { ArticleCard, type ArticleCardData } from "@/components/ArticleCard";
import { articles as staticArticles } from "@/data/articles";
import { usePublishedArticles } from "@/hooks/use-published-articles";
import { useArticleViewCounts } from "@/hooks/use-article-views";
import { articleReadingMinutes } from "@/lib/reading-time";
import { topics } from "@/data/topics";
import { noahideLawsExpanded } from "@/data/noahideExpanded";

import { Button } from "@/components/brand/Button";
import { Section } from "@/components/brand/Section";
import { LawDiagram } from "@/components/brand/LawDiagram";
import { getLawProgress, toggleLaw } from "@/lib/seven-laws-progress";
import { getNoahideFaq } from "@/components/home/NoahideFaq";

const topic = topics["seven-laws"];

const SevenLaws = () => {
  const { t, i18n } = useTranslation("pages");
  const [completed, setCompleted] = useState<boolean[]>(() => Array(7).fill(false));
  const [highlighted, setHighlighted] = useState<number | null>(null);
  const highlightTimer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(highlightTimer.current), []);
  const { count, next, percent, allDone } = getLawProgress(completed);
  const faq = getNoahideFaq(i18n.language);
  const questions = [
    { question: t("sevenLaws.religionQuestion"), slug: "does-keeping-the-seven-laws-mean-joining-a-new-religion" },
    { question: faq.items[0].q, slug: "what-are-the-seven-noahide-laws-and-who-are-they-for" },
    { question: faq.items[2].q, slug: "how-do-i-keep-the-seven-noahide-laws-in-daily-life" },
  ];
  const selectLaw = (index: number) => {
    const element = document.getElementById(`law-${index + 1}`);
    element?.focus({ preventScroll: true });
    element?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    setHighlighted(index);
    clearTimeout(highlightTimer.current);
    highlightTimer.current = setTimeout(() => setHighlighted(null), 1800);
  };
  const { t: tt } = useTranslation("topics");
  const { articles: cms } = usePublishedArticles();
  const { counts } = useArticleViewCounts();
  const {data:pageSeo}=usePagesSeo();
  const lang=i18n.language.startsWith("he")?"he":i18n.language.startsWith("fr")?"fr":"en";

  const title = tt("seven-laws.title");
  const subtitle = tt("seven-laws.subtitle");
  const eyebrow = tt("seven-laws.eyebrow");

  const cards = useMemo<(ArticleCardData & { publishedAt: string })[]>(() => {
    const cmsCards = cms
      .filter((a) => a.topic_slug === "seven-laws")
      .map((a) => ({
        id: a.slug,
        href: `/articles/${a.slug}`,
        title: a.short_title?.trim() || a.title,
        excerpt: a.excerpt,
        image: a.image_url || "/placeholder.svg",
        date: a.display_date || undefined,
        publishedAt: a.published_at || a.created_at,
        readingMinutes: articleReadingMinutes({ body: a.body }),
        views: counts[a.slug],
        contentType: a.content_type ?? undefined,
      }));
    const seen = new Set(cmsCards.map((c) => c.id));
    const seedCards = staticArticles
      .filter((a) => a.topicSlug === "seven-laws" && !seen.has(a.id))
      .map((a) => ({
        id: a.id,
        href: `/articles/${a.id}`,
        title: pageSeo?.find(r=>r.path===`/articles/${a.id}`&&r.lang===lang)?.short_title?.trim() || a.title,
        excerpt: a.excerpt,
        image: a.image,
        date: a.date,
        publishedAt: a.publishedAt,
        readingMinutes: articleReadingMinutes({ body: a.body }),
        views: counts[a.id] ?? a.views,
      }));
    return [...cmsCards, ...seedCards].sort((a, b) => {
      const diff = (b.views ?? 0) - (a.views ?? 0);
      if (diff !== 0) return diff;
      return +new Date(b.publishedAt) - +new Date(a.publishedAt);
    });
  }, [cms, counts, pageSeo, lang]);

  return (
    <Layout>
      <Seo
        title={title}
        description={t("sevenLaws.seoDescription")}
        image={topic.heroImage}
        canonicalPath="/seven-laws"
      />

      <Section className="bg-hero-glow" containerClassName="text-center">
        <div className="mx-auto max-w-3xl">
          <p className="eyebrow inline-block rounded-full border border-border bg-card px-5 py-2">{eyebrow}</p>
          <h1 className="mx-auto mt-5 max-w-[15ch] text-balance font-serif text-4xl font-semibold leading-[1.05] md:text-6xl lg:text-7xl">{title}</h1>
          {subtitle && <p className="mt-5 bg-brand bg-clip-text font-serif text-2xl italic text-transparent md:text-3xl">{subtitle}</p>}
          <div aria-hidden="true" className="mx-auto mt-7 flex max-w-48 items-center gap-4 text-primary"><span className="h-px flex-1 bg-gradient-to-r from-transparent to-sky"/>◆<span className="h-px flex-1 bg-gradient-to-r from-primary to-transparent"/></div>
          <p className="mt-7 text-base leading-7 text-muted-foreground md:text-lg">{t("sevenLaws.intro")}</p>
          <div className="mx-auto mt-8 max-w-md">
            <div role="progressbar" aria-label={t("sevenLaws.yourProgress")} aria-valuemin={0} aria-valuemax={7} aria-valuenow={count} aria-valuetext={t("sevenLaws.progress", { count })} className="h-3 overflow-hidden rounded-full bg-secondary">
              <div className="h-full rounded-full bg-brand transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${percent}%` }}/>
            </div>
            <p aria-live="polite" className="mt-3 text-sm text-muted-foreground">{t("sevenLaws.progress", { count })}</p>
          </div>
          <div className="mt-6">
            {allDone ? <Button asChild className="max-w-full whitespace-normal"><Link to="/community/join">{t("sevenLaws.completeCta")}<Check aria-hidden="true"/></Link></Button> : <Button onClick={() => selectLaw(next)} className="max-w-full whitespace-normal">{t(count === 0 ? "sevenLaws.startLaw" : "sevenLaws.continueLaw", { number: next + 1 })}<ArrowRight aria-hidden="true" className="rtl:rotate-180"/></Button>}
          </div>
          <p className="mt-4 text-xs leading-5 text-muted-foreground">{t("sevenLaws.visitOnly")}</p>
        </div>
      </Section>

      <section aria-label={t("sevenLaws.courseSuffix")} className="mx-auto grid max-w-[1080px] gap-8 px-5 py-14 md:py-20 lg:grid-cols-[.85fr_1.15fr] lg:gap-12">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <LawDiagram completed={completed} labels={noahideLawsExpanded.map(l => `${l.num}. ${l.title}`)} label={title} ofSeven={t("sevenLaws.ofSeven")} onSelect={selectLaw}/>
        </div>
        <ol className="grid gap-5">
          {noahideLawsExpanded.map((law, index) => <li id={`law-${index + 1}`} key={law.slug} tabIndex={-1} className={`card-brand scroll-mt-28 p-6 outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${index === next ? "border-accent" : ""} ${highlighted === index ? "ring-[3px] ring-ring" : ""}`}>
            <div className="flex items-start gap-4">
              <span aria-hidden="true" className={`grid size-[52px] shrink-0 place-items-center rounded-2xl font-serif text-2xl font-semibold ${completed[index] ? "bg-brand text-primary-foreground" : "bg-tint-purple text-primary"}`}>{completed[index] ? <Check/> : law.num}</span>
              <div className="min-w-0 flex-1">
                <h2 className="font-serif text-2xl font-semibold leading-snug"><Link to={`/seven-laws/${law.slug}`} className="text-primary hover:text-purple-deep">{law.title}</Link></h2>
                <p className="mt-2 text-sm italic leading-6 text-muted-foreground">{law.subtitle}</p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${completed[index] ? "bg-tint-purple text-primary" : index === next ? "bg-yellow-soft text-accent-foreground" : "bg-secondary text-muted-foreground"}`}>{completed[index] ? "✓ " : ""}{t(completed[index] ? "sevenLaws.completed" : index === next ? "sevenLaws.upNext" : "sevenLaws.notStarted")}</span>
              <button type="button" aria-pressed={completed[index]} onClick={() => setCompleted(previous => toggleLaw(previous, index))} className="min-h-11 rounded-full px-3 text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring">{t(completed[index] ? "sevenLaws.undo" : "sevenLaws.markComplete")}</button>
            </div>
          </li>)}
        </ol>
      </section>

      <Section className="pt-0 md:pt-0">
        <div className="mb-8 text-center"><p className="eyebrow">{t("sevenLaws.faqEyebrow")}</p><h2 className="mt-3 font-serif text-3xl font-semibold md:text-5xl">{t("sevenLaws.beforeTitle")}</h2></div>
        <ul className="mx-auto grid max-w-[820px] gap-3">{questions.map(item => <li key={item.slug}><Link to={`/qa/${item.slug}`} className="group flex items-center gap-4 rounded-3xl border border-border bg-card px-5 py-5 shadow-card transition hover:-translate-y-0.5 hover:border-primary/40"><span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-tint-purple font-serif text-xl text-primary">?</span><span className="flex-1 font-semibold leading-6">{item.question}</span><ArrowRight aria-hidden="true" className="size-4 shrink-0 text-primary rtl:rotate-180"/></Link></li>)}</ul>
      </Section>

      {cards.length > 0 && <Section tone="soft">
        <div className="mb-10 text-center"><p className="eyebrow">{t("sevenLaws.furtherEyebrow")}</p><h2 className="mt-3 font-serif text-3xl font-semibold md:text-5xl">{t("sevenLaws.furtherTitle")}</h2></div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{cards.map((article, index) => <ArticleCard key={article.id} article={{ ...article, category: title }} index={index} variant="brand"/>)}</div>
        <div className="mt-10 text-center"><Button asChild variant="ghost" className="max-w-full whitespace-normal"><Link to="/articles">{t("sevenLaws.viewArticles")}<ArrowRight aria-hidden="true" className="rtl:rotate-180"/></Link></Button></div>
      </Section>}

      <Section tone="band" containerClassName="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary-foreground/90">{t("sevenLaws.ready")}</p>
        <h2 className="mt-4 font-serif text-3xl font-semibold md:text-5xl">{t("sevenLaws.official")}</h2>
        <p className="mx-auto mt-5 max-w-2xl font-serif text-xl leading-8">{t("sevenLaws.joinBody")}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button asChild className="max-w-full whitespace-normal"><Link to="/community/join">{t("sevenLaws.joinCta")}<ArrowRight aria-hidden="true" className="rtl:rotate-180"/></Link></Button>
          <Button asChild variant="ghost" className="border-primary-foreground/50 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"><Link to="/qa">{t("sevenLaws.askQuestion")}</Link></Button>
        </div>
      </Section>
    </Layout>
  );
};

export default SevenLaws;
