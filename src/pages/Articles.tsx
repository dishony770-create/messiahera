import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { cn } from "@/lib/utils";
import { categories } from "@/data/articles";
import { useAllArticles } from "@/hooks/use-all-articles";
import { ArticleCard } from "@/components/ArticleCard";
import { ArticleListCard } from "@/components/ArticleListCard";
import { CONTENT_TYPES, getContentTypeLabel, type CmsContentType } from "@/lib/cms-articles";


type TypeFilter = "All" | CmsContentType;

const Articles = () => {
  const { i18n } = useTranslation();
  const isHe = i18n.language?.toLowerCase().startsWith("he");
  const [active, setActive] = useState("All");
  const [activeType, setActiveType] = useState<TypeFilter>("All");
  const { all } = useAllArticles();


  const filtered = all.filter((a) => {
    if (active !== "All" && a.category !== active) return false;
    if (activeType !== "All" && a.contentType !== activeType) return false;
    return true;
  });

  return (
    <Layout>
      <Seo
        title="Articles — Read &amp; Reflect"
        description="Essays, stories, and weekly inspiration on the Era of Redemption, the Rebbe King Messiah, the Seven Noahide Laws, and the Rebbe's teachings."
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

        <div className="mt-4 flex flex-wrap justify-center gap-2" data-reveal>
          {(["All", ...CONTENT_TYPES.map((t) => t.value)] as TypeFilter[]).map((t) => {
            const label = t === "All" ? (isHe ? "הכל" : "All") : getContentTypeLabel(t, i18n.language);
            return (
              <button
                key={t}
                onClick={() => setActiveType(t)}
                className={cn(
                  "rounded-full border px-3 py-1 font-sans text-[11px] uppercase tracking-widest transition-all",
                  activeType === t
                    ? "border-[hsl(var(--gold-rich))] bg-[hsl(var(--gold-rich)/0.15)] text-[hsl(var(--gold-deep))]"
                    : "border-border bg-transparent text-foreground/60 hover:border-[hsl(var(--gold-rich))] hover:text-[hsl(var(--gold-rich))]",
                )}
              >
                {label}
              </button>
            );
          })}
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
