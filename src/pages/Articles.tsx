import { useMemo, useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { cn } from "@/lib/utils";
import { articles as staticArticles, categories } from "@/data/articles";
import { usePublishedArticles } from "@/hooks/use-published-articles";
import { ArticleCard, type ArticleCardData } from "@/components/ArticleCard";
import { ArticleListCard } from "@/components/ArticleListCard";

type CardItem = ArticleCardData & {
  category: string;
  publishedAt: string;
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
        description="Essays, stories, and weekly inspiration on the Era of Redemption, the Rebbe King Moshiach, the Seven Noahide Laws, and the Rebbe's teachings."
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

        {/* Mobile: featured first + compact list. Desktop: grid */}
        <div className="mt-14 md:hidden">
          {filtered.length > 0 && (
            <>
              <ArticleCard article={filtered[0]} index={0} />
              <div className="mt-8 space-y-4">
                {filtered.slice(1).map((a, i) => (
                  <ArticleListCard key={a.id} article={a} index={i + 1} />
                ))}
              </div>
            </>
          )}
        </div>
        <div className="mt-14 hidden gap-10 md:grid md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((a, i) => (
            <ArticleCard key={a.id} article={a} index={i} />
          ))}
        </div>
      </section>
    </Layout>
  );
};

export default Articles;
