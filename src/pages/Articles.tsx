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
      <section className="container py-20 md:py-28">
        <div className="text-center" data-reveal>
          <p className="text-xs uppercase tracking-[0.4em] text-accent">The Library</p>
          <h1 className="mt-4 animate-bloom-in font-serif text-5xl md:text-7xl">Articles</h1>
          <div className="gold-divider-ornate mx-auto mt-8 w-48" />
        </div>

        {/* Featured topic pages — accessible only from the library */}
        <div className="mx-auto mt-14 max-w-5xl" data-reveal>
          <p className="text-center text-xs uppercase tracking-[0.4em] text-accent">
            {isHe ? "עיון לפי נושא" : "Browse by Topic"}
          </p>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {[
              {
                to: "/the-rebbe",
                title: isHe ? "הרבי מליובאוויטש" : "The Rebbe",
                desc: isHe ? "חייו, הנהגתו ונבואותיו של מלך המשיח." : "His life, leadership, and prophecies.",
              },
              {
                to: "/770",
                title: "770",
                desc: isHe ? "בית חיינו — מרכז העולם של חב״ד." : "Beit Chayeinu — the world center of Chabad.",
              },
              {
                to: "/moshiach",
                title: isHe ? "גאולה ומשיח" : "Redemption & Messiah",
                desc: isHe ? "החזון של ביאת המשיח והעולם המתוקן." : "The vision of Redemption and a perfected world.",
              },
              {
                to: "/igrot-kodesh",
                title: isHe ? "אגרות קודש" : "Letter from the Rebbe",
                desc: isHe ? "קבלת הוראה ממכתב הרבי." : "Receiving guidance through a letter from the Rebbe.",
              },
            ].map((p) => (
              <Link key={p.to} to={p.to} className="group block">
                <Card className="flex h-full items-start gap-3 rounded-2xl border-2 border-[hsl(var(--gold-rich)/0.35)] bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-[hsl(var(--gold-rich)/0.7)] hover:shadow-elegant">
                  <div className="flex-1">
                    <h3 className="font-serif text-xl text-primary">{p.title}</h3>
                    <p className="mt-2 font-sans text-sm leading-relaxed text-muted-foreground">{p.desc}</p>
                  </div>
                  <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-accent transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                </Card>
              </Link>
            ))}
          </div>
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
