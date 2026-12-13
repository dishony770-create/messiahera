import { usePagesSeo } from "@/hooks/use-page-seo";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { ArticleCard, type ArticleCardData } from "@/components/ArticleCard";
import { articles as staticArticles, type TopicSlug } from "@/data/articles";
import { usePublishedArticles } from "@/hooks/use-published-articles";
import { useArticleViewCounts } from "@/hooks/use-article-views";
import { articleReadingMinutes } from "@/lib/reading-time";

type Props = {
  topicSlug: TopicSlug;
  heroImage: string;
};

export const TopicPage = ({ topicSlug, heroImage }: Props) => {
  const { t, i18n } = useTranslation("topics");
  const eyebrow = t(`${topicSlug}.eyebrow`);
  const title = t(`${topicSlug}.title`);
  const subtitle = t(`${topicSlug}.subtitle`);
  const intro = t(`${topicSlug}.intro`);

  const { articles: cms } = usePublishedArticles();
  const { counts } = useArticleViewCounts();
  const {data:pageSeo}=usePagesSeo();
  const lang=i18n.language.startsWith("he")?"he":i18n.language.startsWith("fr")?"fr":"en";

  const cards = useMemo<(ArticleCardData & { publishedAt: string })[]>(() => {
    const cmsCards = cms
      .filter((a) => a.topic_slug === topicSlug)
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
      .filter((a) => a.topicSlug === topicSlug && !seen.has(a.id))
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
  }, [cms, topicSlug, counts, pageSeo, lang]);

  return (
    <Layout>
      <Seo
        title={subtitle ? `${title} — ${subtitle}` : title}
        description={intro}
        image={heroImage}
        canonicalPath={`/${topicSlug}`}
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: subtitle ? `${title} — ${subtitle}` : title,
            description: intro,
            isPartOf: { "@type": "WebSite", name: "MESSIAHERA" },
            hasPart: cards.map((c) => ({
              "@type": "Article",
              headline: c.title,
              description: c.excerpt,
              image: c.image,
              url: c.href,
            })),
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "/" },
              { "@type": "ListItem", position: 2, name: title, item: `/${topicSlug}` },
            ],
          },
        ]}
      />
      <section className="container py-20 md:py-28">
        <div className="mx-auto max-w-3xl text-center" data-reveal>
          {eyebrow && <p className="text-xs uppercase tracking-[0.4em] text-accent">{eyebrow}</p>}
          <h1 className="mt-4 animate-bloom-in font-serif text-5xl md:text-7xl">{title}</h1>
          {subtitle && (
            <p className="mt-2 font-serif text-2xl italic text-burgundy">{subtitle}</p>
          )}
          <div className="gold-divider-ornate mx-auto mt-8 w-48" />
          {intro && (
            <p className="drop-cap mt-8 text-left font-serif text-lg leading-relaxed text-foreground/80 md:text-xl">
              {intro}
            </p>
          )}
        </div>
      </section>

      {cards.length > 0 && (
        <section className="container pb-24">
          <div className="mt-4 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
            {cards.map((a, i) => (
              <ArticleCard key={a.id} article={a} index={i} showCategory={false} />
            ))}
          </div>
        </section>
      )}
    </Layout>
  );
};
