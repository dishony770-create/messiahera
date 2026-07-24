import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArticleCard, type ArticleCardData } from "@/components/ArticleCard";
import { articles as staticArticles } from "@/data/articles";
import { usePublishedArticles } from "@/hooks/use-published-articles";
import { useArticleViewCounts } from "@/hooks/use-article-views";
import { articleReadingMinutes } from "@/lib/reading-time";
import { topics } from "@/data/topics";
import { noahideLawsExpanded } from "@/data/noahideExpanded";
import { useCourseProgress } from "@/hooks/use-course-progress";
import { cn } from "@/lib/utils";

const orderedSlugs = noahideLawsExpanded.map((l) => l.slug);
const topic = topics["seven-laws"];

const SevenLaws = () => {
  const { t } = useTranslation("pages");
  const { t: tt } = useTranslation("topics");
  const { articles: cms } = usePublishedArticles();
  const { counts } = useArticleViewCounts();
  const progress = useCourseProgress(orderedSlugs);

  const title = tt("seven-laws.title");
  const subtitle = tt("seven-laws.subtitle");
  const eyebrow = tt("seven-laws.eyebrow");

  const cards = useMemo<(ArticleCardData & { publishedAt: string })[]>(() => {
    const cmsCards = cms
      .filter((a) => a.topic_slug === "seven-laws")
      .map((a) => ({
        id: a.slug,
        href: `/articles/${a.slug}`,
        title: a.title,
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
        title: a.title,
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
  }, [cms, counts]);

  const startSlug = progress.firstUncompletedSlug();
  const startLabel =
    progress.doneCount === 0
      ? t("sevenLaws.start")
      : progress.allDone
        ? t("sevenLaws.review")
        : t("sevenLaws.continue");

  const remaining = progress.total - progress.doneCount;
  const remainingText = progress.allDone
    ? t("sevenLaws.allDone")
    : remaining === 1
      ? t("sevenLaws.remainingOne", { count: remaining })
      : t("sevenLaws.remainingOther", { count: remaining });

  return (
    <Layout>
      <Seo
        title={`${title} — ${t("sevenLaws.courseSuffix")}`}
        description={t("sevenLaws.seoDescription")}
        image={topic.heroImage}
        canonicalPath="/seven-laws"
      />

      <section className="container py-16 md:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-accent">{eyebrow}</p>
          <h1 className="mt-4 animate-bloom-in font-serif text-5xl md:text-7xl">{title}</h1>
          {subtitle && (
            <p className="mt-2 font-serif text-2xl italic text-burgundy">{subtitle}</p>
          )}
          <div className="gold-divider-ornate mx-auto mt-8 w-48" />
          <p className="mt-8 font-serif text-lg leading-relaxed text-foreground/80 md:text-xl">
            {t("sevenLaws.intro")}
          </p>
        </div>
      </section>

      <section className="container pb-16 md:pb-24">
        <div className="mx-auto max-w-3xl rounded-sm border border-accent/25 bg-background/70 p-6 md:p-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-accent">{t("sevenLaws.yourProgress")}</p>
              <p className="mt-2 font-serif text-3xl text-primary">
                {progress.doneCount} <span className="text-muted-foreground">/ {progress.total}</span>
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{remainingText}</p>
            </div>
            <div className="flex items-center gap-3">
              {progress.doneCount > 0 && (
                <Button variant="outline" size="sm" onClick={progress.reset}>
                  <RotateCcw className="h-4 w-4" />
                  {t("sevenLaws.reset")}
                </Button>
              )}
              <Button asChild size="lg">
                <Link to={`/seven-laws/${startSlug}`}>
                  {startLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
          <Progress value={progress.percent} className="mt-6 h-2" />

          <ol className="mt-8 divide-y divide-accent/15">
            {noahideLawsExpanded.map((l) => {
              const isDoneL = progress.isDone(l.slug);
              return (
                <li key={l.slug}>
                  <Link
                    to={`/seven-laws/${l.slug}`}
                    className="group flex items-center gap-4 py-4 transition hover:bg-accent/5"
                  >
                    <span
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border font-serif text-lg",
                        isDoneL
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-accent/40 text-accent",
                      )}
                    >
                      {isDoneL ? <Check className="h-5 w-5" /> : l.num}
                    </span>
                    <div className="flex-1">
                      <p className="font-serif text-lg text-primary">{l.title}</p>
                      <p className="text-sm italic text-muted-foreground">{l.subtitle}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-accent opacity-0 transition group-hover:opacity-100" />
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {cards.length > 0 && (
        <section className="container pb-24">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs uppercase tracking-[0.3em] text-accent">{t("sevenLaws.furtherEyebrow")}</p>
            <h2 className="mt-3 font-serif text-3xl md:text-4xl">{t("sevenLaws.furtherTitle")}</h2>
            <div className="gold-divider mx-auto mt-6 w-24" />
          </div>
          <div className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
            {cards.map((a, i) => (
              <ArticleCard key={a.id} article={a} index={i} showCategory={false} />
            ))}
          </div>
        </section>
      )}
    </Layout>
  );
};

export default SevenLaws;
