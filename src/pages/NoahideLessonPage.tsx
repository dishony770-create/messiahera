import { useMemo } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { noahideLawsExpanded } from "@/data/noahideExpanded";
import { cn } from "@/lib/utils";

const orderedSlugs = noahideLawsExpanded.map((l) => l.slug);

const NoahideLessonPage = () => {
  const { t } = useTranslation("pages");
  const { slug = "" } = useParams();

  const law = useMemo(() => noahideLawsExpanded.find((l) => l.slug === slug), [slug]);

  if (!law) {
    return <Navigate to="/seven-laws" replace />;
  }

  const index = orderedSlugs.indexOf(law.slug);
  const prev = index > 0 ? noahideLawsExpanded[index - 1] : null;
  const next = index < noahideLawsExpanded.length - 1 ? noahideLawsExpanded[index + 1] : null;

  return (
    <Layout>
      <Seo
        title={`Law ${law.num}: ${law.title} — The Seven Noahide Laws`}
        description={`${law.title} — ${law.subtitle}. ${law.sections[0].body.slice(0, 140)}`}
        canonicalPath={`/seven-laws/${law.slug}`}
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "LearningResource",
            name: `Law ${law.num}: ${law.title}`,
            description: law.subtitle,
            learningResourceType: "Article",
            inLanguage: "en-US",
            isPartOf: {
              "@type": "CreativeWorkSeries",
              name: "The Seven Noahide Laws — Study Guide",
              url: "/seven-laws",
            },
          },
        ]}
      />

      <article className="bg-gradient-parchment">
        <div className="container py-10 md:py-14">
          <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[260px_1fr]">
            {/* Sidebar / lesson list */}
            <aside className="md:sticky md:top-24 md:self-start">
              <div className="rounded-sm border border-accent/20 bg-background/60 p-4">
                <Link
                  to="/seven-laws"
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-accent hover:text-accent/80"
                >
                  <ArrowLeft className="h-3 w-3" />
                  {t("noahideLesson.courseHome")}
                </Link>
                <ol className="mt-5 space-y-1">
                  {noahideLawsExpanded.map((l) => {
                    const isCurrent = l.slug === law.slug;
                    return (
                      <li key={l.slug}>
                        <Link
                          to={`/seven-laws/${l.slug}`}
                          className={cn(
                            "flex items-center gap-3 rounded-sm px-2 py-2 text-sm transition",
                            isCurrent
                              ? "bg-accent/10 text-foreground"
                              : "text-muted-foreground hover:bg-accent/5 hover:text-foreground",
                          )}
                        >
                          <span
                            className={cn(
                              "flex h-6 w-6 shrink-0 transition-all duration-300 items-center justify-center rounded-full border text-xs font-serif",
                              isCurrent
                                ? "scale-110 border-accent bg-accent text-accent-foreground"
                                : "border-foreground/20 text-muted-foreground",
                            )}
                          >
                            {l.num}
                          </span>
                          <span className="font-serif leading-tight">{l.shortNav}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </aside>

            {/* Lesson content */}
            <div key={law.slug}>
              <div className="animate-bloom-in flex items-center gap-4">
                <span className="flex h-14 w-14 rotate-45 items-center justify-center border-2 border-accent bg-background/70"><span className="-rotate-45 font-serif text-2xl text-accent">{law.num}</span></span>
              </div>
              <p className="mt-6 animate-fade-in text-xs uppercase tracking-[0.4em] text-accent">
                {t("noahideLesson.lessonOf", { num: law.num, total: noahideLawsExpanded.length })}
              </p>
              <h1 className="mt-3 animate-fade-in font-serif text-4xl leading-tight text-primary md:text-5xl">
                {law.title}
              </h1>
              <p className="mt-2 font-serif text-lg italic text-muted-foreground md:text-xl">
                {law.subtitle}
              </p>
              <div className="gold-divider my-6 w-24" />

              <div className="space-y-8">
                {law.sections.map((s, i) => (
                  <section key={i} className="animate-fade-in opacity-0 [animation-fill-mode:forwards] border-s-2 border-accent/20 ps-5 transition-colors hover:border-accent" style={{ animationDelay: `${150 + i * 120}ms` }}>
                    <h2 className="font-serif text-2xl text-primary md:text-3xl">
                      {s.heading}
                    </h2>
                    <div className="mt-3 space-y-4 font-serif text-base leading-relaxed text-foreground/85 md:text-lg">
                      {s.body.split("\n\n").map((p, j) => (
                        <p key={j}>{p}</p>
                      ))}
                    </div>
                  </section>
                ))}
              </div>

              {/* Prev / next */}
              <div className="mt-14">
                <div className="gold-divider-ornate mx-auto mb-8 w-40" />
                <div className="grid gap-4 sm:grid-cols-2">
                  {prev ? (
                    <Link
                      to={`/seven-laws/${prev.slug}`}
                      className="group flex items-center gap-3 border border-accent/25 bg-background/70 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-lg"
                    >
                      <ArrowLeft className="h-4 w-4 text-accent transition-transform group-hover:-translate-x-1 rtl:rotate-180" />
                      <span className="font-serif text-primary">{t("noahideLesson.lessonShort", { num: prev.num, title: prev.shortNav })}</span>
                    </Link>
                  ) : (
                    <span />
                  )}
                  {next ? (
                    <Link
                      to={`/seven-laws/${next.slug}`}
                      className="group flex items-center justify-end gap-3 border border-accent/25 bg-background/70 p-4 text-end transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-lg"
                    >
                      <span className="font-serif text-primary">{t("noahideLesson.lessonShort", { num: next.num, title: next.shortNav })}</span>
                      <ArrowRight className="h-4 w-4 text-accent transition-transform group-hover:translate-x-1 rtl:rotate-180" />
                    </Link>
                  ) : (
                    <span />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>
    </Layout>
  );
};

export default NoahideLessonPage;
