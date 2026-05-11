import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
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
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-accent">{eyebrow}</p>
          <h1 className="mt-4 font-serif text-5xl md:text-7xl">{title}</h1>
          {subtitle && (
            <p className="mt-2 font-serif text-2xl italic text-burgundy">{subtitle}</p>
          )}
          <div className="gold-divider mx-auto mt-8 w-32" />
          <p className="mt-8 font-serif text-lg leading-relaxed text-foreground/80">{intro}</p>
        </div>

      </section>
    </Layout>
  );
};
