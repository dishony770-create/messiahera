import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, RotateCcw } from "lucide-react";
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
const t = topics["seven-laws"];

const SevenLaws = () => {
  const { articles: cms } = usePublishedArticles();
  const { counts } = useArticleViewCounts();
  const progress = useCourseProgress(orderedSlugs);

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
  const startLabel = progress.doneCount === 0
    ? "Start the course"
    : progress.allDone
      ? "Review the course"
      : "Continue the course";

  return (
    <Layout>
      <Seo
        title={`${t.title} — A Course in Seven Lessons`}
        description="An interactive course on the Seven Noahide Laws — the moral foundation given by G-d to all humanity. Study, complete, and progress."
        image={t.heroImage}
        canonicalPath="/seven-laws"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "Course",
            name: `${t.title} — A Course in Seven Lessons`,
            description:
              "An interactive course on the Seven Noahide Laws given by G-d to all humanity.",
            provider: { "@type": "Organization", name: "MESSIAHERA" },
            hasCourseInstance: noahideLawsExpanded.map((l) => ({
              "@type": "CourseInstance",
              name: `Lesson ${l.num}: ${l.title}`,
              url: `/seven-laws/${l.slug}`,
            })),
          },
        ]}
      />

      <section className="container py-16 md:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-accent">{t.eyebrow}</p>
          <h1 className="mt-4 animate-bloom-in font-serif text-5xl md:text-7xl">{t.title}</h1>
          {t.subtitle && (
            <p className="mt-2 font-serif text-2xl italic text-burgundy">{t.subtitle}</p>
          )}
          <div className="gold-divider-ornate mx-auto mt-8 w-48" />
          <p className="mt-8 font-serif text-lg leading-relaxed text-foreground/80 md:text-xl">
            A seven-lesson course on the universal commandments given by G-d to all humanity
            through Noah and reaffirmed at Sinai. Study each law in depth, then mark it complete
            to move on to the next.
          </p>
        </div>
      </section>

      {/* Course panel */}
      <section className="container pb-16 md:pb-24">
        <div className="mx-auto max-w-3xl rounded-sm border border-accent/25 bg-background/70 p-6 md:p-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-accent">Your progress</p>
              <p className="mt-2 font-serif text-3xl text-primary">
                {progress.doneCount} <span className="text-foreground/50">/ {progress.total}</span>
              </p>
              <p className="mt-1 text-sm text-foreground/60">
                {progress.allDone
                  ? "All lessons complete — mazal tov!"
                  : `${progress.total - progress.doneCount} ${progress.total - progress.doneCount === 1 ? "lesson" : "lessons"} remaining`}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {progress.doneCount > 0 && (
                <Button variant="outline" size="sm" onClick={progress.reset}>
                  <RotateCcw className="h-4 w-4" />
                  Reset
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
                      <p className="text-sm italic text-foreground/60">{l.subtitle}</p>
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
            <p className="text-xs uppercase tracking-[0.3em] text-accent">Further reading</p>
            <h2 className="mt-3 font-serif text-3xl md:text-4xl">Articles on the Seven Laws</h2>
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
