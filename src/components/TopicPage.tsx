import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import type { TopicArticle } from "@/data/topics";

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

export const TopicPage = ({ eyebrow, title, subtitle, intro, heroImage, articles, topicSlug }: Props) => {
  return (
    <Layout>
      <section className="container py-20 md:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-accent">{eyebrow}</p>
          <h1 className="mt-4 font-serif text-5xl md:text-7xl">{title}</h1>
          {subtitle && (
            <p className="mt-2 font-serif text-2xl italic text-burgundy">{subtitle}</p>
          )}
          <div className="gold-divider mx-auto mt-8 w-32" />
          <p className="mt-8 font-serif text-lg leading-relaxed text-foreground/80">{intro}</p>
        </div>

        <div className="mx-auto mt-12 max-w-5xl overflow-hidden shadow-elegant">
          <img
            src={heroImage}
            alt={title}
            loading="lazy"
            width={1024}
            height={768}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="mt-20 text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-accent">Articles</p>
          <h2 className="mt-3 font-serif text-3xl md:text-4xl">Read & Reflect</h2>
          <div className="gold-divider mx-auto mt-6 w-24" />
        </div>

        <div className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <Link
              key={a.id}
              to={`/articles/${topicSlug}/${a.id}`}
              className="group block"
            >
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
              <h3 className="mt-4 font-serif text-2xl leading-snug transition-colors group-hover:text-burgundy">
                {a.title}
              </h3>
              <p className="mt-2 font-sans text-sm leading-relaxed text-muted-foreground">{a.excerpt}</p>
              {a.date && (
                <p className="mt-3 font-sans text-xs uppercase tracking-widest text-foreground/50">{a.date}</p>
              )}
            </Link>
          ))}
        </div>
      </section>
    </Layout>
  );
};
