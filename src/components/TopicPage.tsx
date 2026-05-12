import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import type { TopicArticle } from "@/data/topics";
import { usePublishedArticles } from "@/hooks/use-published-articles";
import { useMemo } from "react";

export type { TopicArticle };

type Props = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  intro: string;
  heroImage: string;
  articles: TopicArticle[];
  topicSlug: string;
};

type Card = { id: string; href: string; title: string; excerpt: string; image: string; date?: string };

export const TopicPage = ({ eyebrow, title, subtitle, intro, heroImage, articles, topicSlug }: Props) => {
  const { articles: cms } = usePublishedArticles();
  const cards = useMemo<Card[]>(() => {
    const cmsCards: Card[] = cms
      .filter((a) => a.topic_slug === topicSlug)
      .map((a) => ({
        id: a.slug,
        href: `/articles/${a.slug}`,
        title: a.title,
        excerpt: a.excerpt,
        image: a.image_url || "/placeholder.svg",
        date: a.display_date || undefined,
      }));
    const seen = new Set(cmsCards.map((c) => c.id));
    const seedCards: Card[] = articles
      .filter((a) => !seen.has(a.id))
      .map((a) => ({
        id: a.id,
        href: `/articles/${topicSlug}/${a.id}`,
        title: a.title,
        excerpt: a.excerpt,
        image: a.image,
        date: a.date,
      }));
    return [...cmsCards, ...seedCards];
  }, [cms, articles, topicSlug]);

  return (
    <Layout>
      <Seo
        title={subtitle ? `${title} — ${subtitle}` : title}
        description={intro}
        image={heroImage}
        type="article"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: title,
          description: intro,
          image: heroImage,
          inLanguage: "en-US",
        }}
      />
      <section className="container py-20 md:py-28">
        <div className="mx-auto max-w-3xl text-center" data-reveal>
          <p className="text-xs uppercase tracking-[0.4em] text-accent">{eyebrow}</p>
          <h1 className="mt-4 animate-bloom-in font-serif text-5xl md:text-7xl">{title}</h1>
          {subtitle && (
            <p className="mt-2 font-serif text-2xl italic text-burgundy">{subtitle}</p>
          )}
          <div className="gold-divider-ornate mx-auto mt-8 w-48" />
          <p className="drop-cap mt-8 text-left font-serif text-lg leading-relaxed text-foreground/80 md:text-xl">
            {intro}
          </p>
        </div>
      </section>

      {articles.length > 0 && (
        <section className="container pb-24">
          <div className="mt-4 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((a, i) => (
              <Link
                key={a.id}
                to={`/articles/${topicSlug}/${a.id}`}
                className="group block hover-lift"
                data-reveal
                style={{ transitionDelay: `${Math.min(i * 80, 400)}ms` }}
              >
                <article>
                  <div className="aspect-[4/3] overflow-hidden bg-muted">
                    <img
                      src={a.image}
                      alt={a.title}
                      loading="lazy"
                      width={1024}
                      height={768}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <h3 className="mt-4 font-serif text-2xl leading-snug transition-colors group-hover:text-burgundy-rich">
                    {a.title}
                  </h3>
                  <p className="mt-2 font-sans text-sm leading-relaxed text-muted-foreground">{a.excerpt}</p>
                  {a.date && (
                    <p className="mt-3 font-sans text-xs uppercase tracking-widest text-foreground/50">{a.date}</p>
                  )}
                </article>
              </Link>
            ))}
          </div>
        </section>
      )}
    </Layout>
  );
};

