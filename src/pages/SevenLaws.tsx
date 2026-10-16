import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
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

const topic = topics["seven-laws"];

const SevenLaws = () => {
  const { t } = useTranslation("pages");
  const { t: tt } = useTranslation("topics");
  const { articles: cms } = usePublishedArticles();
  const { counts } = useArticleViewCounts();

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

  return (
    <Layout>
      <Seo
        title={title}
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
        <div className="mx-auto max-w-3xl">
          <svg viewBox="0 0 400 400" className="mx-auto w-full max-w-md" role="img" aria-label={title}>
            {(() => {
              const pts = noahideLawsExpanded.map((_, i) => {
                const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
                return [200 + 150 * Math.cos(a), 200 + 150 * Math.sin(a)] as const;
              });
              const poly = pts.map((p) => p.join(",")).join(" ");
              const star = [0, 3, 6, 2, 5, 1, 4].map((i) => pts[i].join(",")).join(" ");
              return (
                <g>
                  <circle cx="200" cy="200" r="185" fill="none" stroke="hsl(var(--accent))" strokeOpacity="0.25" strokeDasharray="2 6" />
                  <circle cx="200" cy="200" r="150" fill="none" stroke="hsl(var(--accent))" strokeOpacity="0.35" />
                  <polygon points={poly} fill="hsl(var(--accent) / 0.05)" stroke="hsl(var(--accent))" strokeWidth="1.5" />
                  <polygon points={star} fill="none" stroke="hsl(var(--primary))" strokeOpacity="0.45" />
                  {pts.map(([x, y], i) => (
                    <line key={`l${i}`} x1="200" y1="200" x2={x} y2={y} stroke="hsl(var(--accent))" strokeOpacity="0.3" />
                  ))}
                  <circle cx="200" cy="200" r="42" fill="hsl(var(--background))" stroke="hsl(var(--accent))" strokeWidth="2" />
                  <text x="200" y="208" textAnchor="middle" className="fill-primary font-serif" fontSize="24">7</text>
                  {noahideLawsExpanded.map((l, i) => (
                    <Link key={l.slug} to={`/seven-laws/${l.slug}`} aria-label={l.title}>
                      <circle cx={pts[i][0]} cy={pts[i][1]} r="24" fill="hsl(var(--accent))" className="transition-opacity hover:opacity-80" />
                      <text x={pts[i][0]} y={pts[i][1] + 7} textAnchor="middle" fontSize="20" className="fill-accent-foreground font-serif pointer-events-none">{l.num}</text>
                    </Link>
                  ))}
                </g>
              );
            })()}
          </svg>
          <ol className="mt-10 grid gap-3 sm:grid-cols-2">
            {noahideLawsExpanded.map((l) => (
              <li key={l.slug}>
                <Link to={`/seven-laws/${l.slug}`} className="group flex items-center gap-4 border border-accent/25 p-4 transition hover:bg-accent/5">
                  <span className="flex h-10 w-10 shrink-0 rotate-45 items-center justify-center border border-accent font-serif text-lg text-accent">
                    <span className="-rotate-45">{l.num}</span>
                  </span>
                  <div className="flex-1">
                    <p className="font-serif text-lg text-primary">{l.title}</p>
                    <p className="text-sm italic text-muted-foreground">{l.subtitle}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-accent rtl:rotate-180" />
                </Link>
              </li>
            ))}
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
