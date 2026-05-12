import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { cn } from "@/lib/utils";
import { articles as staticArticles, categories } from "@/data/articles";
import { usePublishedArticles } from "@/hooks/use-published-articles";

type CardItem = {
  id: string;
  href: string;
  title: string;
  excerpt: string;
  image: string;
  category: string;
  date: string;
  publishedAt: string;
  views: number;
};

const Articles = () => {
  const [active, setActive] = useState("All");
  const { articles: cmsArticles } = usePublishedArticles();

  const all = useMemo<CardItem[]>(() => {
    const cms: CardItem[] = cmsArticles.map((a) => ({
      id: a.slug,
      href: `/articles/${a.slug}`,
      title: a.title,
      excerpt: a.excerpt,
      image: a.image_url || "/placeholder.svg",
      category: a.category,
      date: a.display_date || "",
      publishedAt: a.published_at || a.created_at,
      views: 0,
    }));
    const seen = new Set(cms.map((c) => c.id));
    const seed: CardItem[] = staticArticles
      .filter((a) => !seen.has(a.id))
      .map((a) => ({
        id: a.id,
        href: `/articles/${a.id}`,
        title: a.title,
        excerpt: a.excerpt,
        image: a.image,
        category: a.category,
        date: a.date,
        publishedAt: a.publishedAt,
        views: a.views,
      }));
    return [...cms, ...seed].sort(
      (a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt),
    );
  }, [cmsArticles]);

  const filtered = active === "All" ? all : all.filter((a) => a.category === active);

  return (
    <Layout>
      <Seo
        title="Articles — Read &amp; Reflect"
        description="Essays, stories, and weekly inspiration on the Geulah, the Rebbe King Moshiach, the Seven Noahide Laws, and the Rebbe's teachings."
        canonicalPath="/articles"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Articles — Read & Reflect",
          inLanguage: "en-US",
        }}
      />
      <section className="container py-20 md:py-28">
        <div className="text-center" data-reveal>
          <p className="text-xs uppercase tracking-[0.4em] text-accent">The Library</p>
          <h1 className="mt-4 animate-bloom-in font-serif text-5xl md:text-7xl">Articles</h1>
          <div className="gold-divider-ornate mx-auto mt-8 w-48" />
        </div>

        <div className="mt-12 flex flex-wrap justify-center gap-2" data-reveal>
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setActive(c)}
              className={cn(
                "rounded-sm border px-4 py-2 font-sans text-xs uppercase tracking-widest transition-all",
                active === c
                  ? "btn-royal border-0 text-burgundy-foreground hover:text-burgundy-foreground"
                  : "border-border bg-transparent text-foreground/70 hover:border-[hsl(var(--gold-rich))] hover:text-[hsl(var(--gold-rich))]",
              )}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="mt-14 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((a, i) => (
            <Link
              key={a.id}
              to={a.href}
              className="group block hover-lift"
              data-reveal
              style={{ transitionDelay: `${Math.min(i * 60, 480)}ms` }}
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
                <h2 className="mt-2 font-serif text-2xl leading-snug transition-colors group-hover:text-burgundy-rich">
                  {a.title}
                </h2>
                <p className="mt-2 font-sans text-sm leading-relaxed text-muted-foreground">{a.excerpt}</p>
                {a.date && (
                  <p className="mt-3 font-sans text-xs uppercase tracking-widest text-foreground/50">{a.date}</p>
                )}
              </article>
            </Link>
          ))}
        </div>
      </section>
    </Layout>
  );
};

export default Articles;
