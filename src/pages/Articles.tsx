import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { categories } from "@/data/articles";
import { useAllArticles } from "@/hooks/use-all-articles";
import { ArticleCard } from "@/components/ArticleCard";
import { ArticleListCard } from "@/components/ArticleListCard";
import { CONTENT_TYPES, getContentTypeLabel, type CmsContentType } from "@/lib/cms-articles";


type TypeFilter = "All" | CmsContentType;

const Articles = () => {
  const { i18n, t } = useTranslation("articles");
  const isHe = i18n.language?.toLowerCase().startsWith("he");
  const [active, setActive] = useState("All");
  const [activeType, setActiveType] = useState<TypeFilter>("All");
  const { all } = useAllArticles();


  const filtered = all.filter((a) => {
    if (active !== "All" && a.category !== active) return false;
    if (activeType !== "All" && a.contentType !== activeType) return false;
    return true;
  });

  const topics = [
    { to: "/the-rebbe", title: t("topics.rebbeTitle") },
    { to: "/770", title: "770" },
    { to: "/moshiach", title: t("topics.moshiachTitle") },
    { to: "/igrot-kodesh", title: t("topics.igrotTitle") },
  ];

  return (
    <Layout>
      <Seo
        title="Articles — Read & Reflect"
        description="Essays, stories, and weekly inspiration on the Era of Redemption, the Rebbe King Messiah, and the Seven Noahide Laws."
        canonicalPath="/articles"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Articles — Read & Reflect",
          inLanguage: "en-US",
        }}
      />
      <section className="container py-8 md:py-14">
        <div className="text-center" data-reveal>
          <p className="text-xs uppercase tracking-[0.4em] text-accent">{t("library")}</p>
          <h1 className="mt-2 animate-bloom-in font-serif text-4xl md:text-6xl">{t("articles")}</h1>
          <div className="gold-divider-ornate mx-auto mt-4 w-40" />
        </div>

        <div className="mt-6 md:mt-10 md:grid md:grid-cols-[240px_1fr] md:gap-10 lg:grid-cols-[260px_1fr]">
          {/* Filters: horizontal strip on mobile, sticky sidebar on desktop */}
          <aside className="md:sticky md:top-24 md:self-start">
            <p className="hidden text-xs uppercase tracking-[0.3em] text-accent md:block">{t("browseByTopic")}</p>
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 md:mx-0 md:mt-3 md:flex-col md:overflow-visible md:px-0">
              {topics.map((p) => (
                <Link
                  key={p.to}
                  to={p.to}
                  className="group flex shrink-0 items-center justify-between gap-2 rounded-full border border-[hsl(var(--gold-rich)/0.45)] bg-card px-4 py-2 font-serif text-sm text-primary shadow-soft transition-all hover:border-[hsl(var(--gold-rich))] md:rounded-lg md:py-2.5"
                >
                  <span className="whitespace-nowrap">{p.title}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                </Link>
              ))}
            </div>

            <p className="mt-6 hidden text-xs uppercase tracking-[0.3em] text-accent md:block">{t("categories", "Categories")}</p>
            <div className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-2 md:mx-0 md:flex-col md:overflow-visible md:px-0">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setActive(c)}
                  className={cn(
                    "shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-start font-sans text-xs uppercase tracking-widest transition-all md:rounded-md",
                    active === c
                      ? "btn-royal border-0 text-burgundy-foreground hover:text-burgundy-foreground"
                      : "border-border bg-transparent text-muted-foreground hover:border-[hsl(var(--gold-rich))] hover:text-[hsl(var(--gold-rich))]",
                  )}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-2 md:mx-0 md:mt-5 md:flex-wrap md:overflow-visible md:px-0">
              {(["All", ...CONTENT_TYPES.map((t) => t.value)] as TypeFilter[]).map((typ) => {
                const label = typ === "All" ? t("all") : getContentTypeLabel(typ, i18n.language);
                return (
                  <button
                    key={typ}
                    onClick={() => setActiveType(typ)}
                    className={cn(
                      "shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 font-sans text-[11px] uppercase tracking-widest transition-all",
                      activeType === typ
                        ? "border-[hsl(var(--gold-rich))] bg-[hsl(var(--gold-rich)/0.15)] text-[hsl(var(--gold-deep))]"
                        : "border-border bg-transparent text-muted-foreground hover:border-[hsl(var(--gold-rich))] hover:text-[hsl(var(--gold-rich))]",
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </aside>

          <div>
            <div className="mt-4 md:hidden">
              {filtered.length > 0 && (
                <>
                  <ArticleCard article={filtered[0]} index={0} />
                  <div className="mt-6 space-y-4">
                    {filtered.slice(1).map((a, i) => (
                      <ArticleListCard key={a.id} article={a} index={i + 1} />
                    ))}
                  </div>
                </>
              )}
            </div>
            <div className="hidden gap-8 md:grid md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((a, i) => (
                <ArticleCard key={a.id} article={a} index={i} />
              ))}
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Articles;
