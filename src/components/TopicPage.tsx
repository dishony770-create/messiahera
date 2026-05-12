import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import type { TopicArticle } from "@/data/topics";
import { articles as libraryArticles, type Article } from "@/data/articles";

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

const TOPIC_CATEGORY_MAP: Record<string, string[]> = {
  moshiach: ["Geulah & Moshiach"],
  geulah: ["Geulah & Moshiach"],
  "770": ["Rebbe's Teachings", "Geulah & Moshiach"],
  "seven-laws": ["7 Noahide Laws"],
};

const getTopicArticles = (slug: string, limit = 6): Article[] => {
  const cats = TOPIC_CATEGORY_MAP[slug];
  if (!cats?.length) return [];
  const matching = libraryArticles.filter((a) => cats.includes(a.category));
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const fresh = matching
    .filter((a) => new Date(a.publishedAt).getTime() >= weekAgo)
    .sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));
  const rest = matching
    .filter((a) => new Date(a.publishedAt).getTime() < weekAgo)
    .sort((a, b) => b.views - a.views);
  return [...fresh, ...rest].slice(0, limit);
};

export const TopicPage = ({ eyebrow, title, subtitle, intro, heroImage, articles, topicSlug }: Props) => {
  const topicArticles = getTopicArticles(topicSlug);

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

      {topicArticles.length > 0 && (
        <section className="container pb-24">
          <div className="text-center" data-reveal>
            <p className="text-xs uppercase tracking-[0.4em] text-accent">From the Library</p>
            <h2 className="mt-4 font-serif text-4xl md:text-5xl">Articles on {title}</h2>
            <div className="gold-divider-ornate mx-auto mt-6 w-32" />
          </div>

          <div className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
            {topicArticles.map((a, i) => (
              <Link
                key={a.id}
                to={`/articles/${a.id}`}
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
                  <p className="mt-4 text-xs uppercase tracking-widest text-accent">{a.category}</p>
                  <h3 className="mt-2 font-serif text-2xl leading-snug transition-colors group-hover:text-burgundy-rich">
                    {a.title}
                  </h3>
                  <p className="mt-2 font-sans text-sm leading-relaxed text-muted-foreground">{a.excerpt}</p>
                  <p className="mt-3 font-sans text-xs uppercase tracking-widest text-foreground/50">{a.date}</p>
                </article>
              </Link>
            ))}
          </div>

          <div className="mt-12 text-center" data-reveal>
            <Link
              to="/articles"
              className="btn-royal inline-flex items-center justify-center rounded-sm border-0 px-7 py-3 font-sans text-xs uppercase tracking-[0.3em] text-burgundy-foreground hover:text-burgundy-foreground"
            >
              View all articles
            </Link>
          </div>
        </section>
      )}
    </Layout>
  );
};
