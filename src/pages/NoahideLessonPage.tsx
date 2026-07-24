import { useMemo } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { noahideLawsExpanded } from "@/data/noahideExpanded";
import { useCourseProgress } from "@/hooks/use-course-progress";
import { cn } from "@/lib/utils";

const orderedSlugs = noahideLawsExpanded.map((l) => l.slug);

const NoahideLessonPage = () => {
  const { t } = useTranslation("pages");
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const progress = useCourseProgress(orderedSlugs);

  const law = useMemo(() => noahideLawsExpanded.find((l) => l.slug === slug), [slug]);

  if (!law) {
    return <Navigate to="/seven-laws" replace />;
  }

  const index = orderedSlugs.indexOf(law.slug);
  const prev = index > 0 ? noahideLawsExpanded[index - 1] : null;
  const next = index < noahideLawsExpanded.length - 1 ? noahideLawsExpanded[index + 1] : null;
  const done = progress.isDone(law.slug);

  const handleComplete = () => {
    progress.markDone(law.slug);
    if (next) {
      toast.success(t("noahideLesson.toastComplete", { num: law.num }));
      setTimeout(() => navigate(`/seven-laws/${next.slug}`), 600);
    } else {
      toast.success(t("noahideLesson.toastCourseDone"));
      setTimeout(() => navigate("/seven-laws"), 800);
    }
  };

  return (
    <Layout>
      <Seo
        title={`Lesson ${law.num}: ${law.title} — The Seven Noahide Laws Course`}
        description={`${law.title} — ${law.subtitle}. ${law.sections[0].body.slice(0, 140)}`}
        canonicalPath={`/seven-laws/${law.slug}`}
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "LearningResource",
            name: `Lesson ${law.num}: ${law.title}`,
            description: law.subtitle,
            learningResourceType: "Lesson",
            inLanguage: "en-US",
            isPartOf: {
              "@type": "Course",
              name: "The Seven Noahide Laws — A Course",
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
                <div className="mt-4">
                  <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
                    {t("noahideLesson.progress")}
                  </p>
                  <Progress value={progress.percent} className="mt-2 h-1.5" />
                  <p className="mt-1 text-xs text-muted-foreground">
                    {t("noahideLesson.ofComplete", { done: progress.doneCount, total: progress.total })}
                  </p>
                </div>
                <ol className="mt-5 space-y-1">
                  {noahideLawsExpanded.map((l) => {
                    const isCurrent = l.slug === law.slug;
                    const isDoneL = progress.isDone(l.slug);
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
                              "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-serif",
                              isDoneL
                                ? "border-accent bg-accent text-accent-foreground"
                                : isCurrent
                                  ? "border-accent text-accent"
                                  : "border-foreground/20 text-muted-foreground",
                            )}
                          >
                            {isDoneL ? <Check className="h-3.5 w-3.5" /> : l.num}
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
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-accent">
                {t("noahideLesson.lessonOf", { num: law.num, total: noahideLawsExpanded.length })}
              </p>
              <h1 className="mt-3 font-serif text-4xl leading-tight text-primary md:text-5xl">
                {law.title}
              </h1>
              <p className="mt-2 font-serif text-lg italic text-muted-foreground md:text-xl">
                {law.subtitle}
              </p>
              <div className="gold-divider my-6 w-24" />

              <div className="space-y-8">
                {law.sections.map((s, i) => (
                  <section key={i}>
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

              {/* Complete + nav */}
              <div className="mt-12 rounded-sm border border-accent/30 bg-background/70 p-6 md:p-8">
                {done ? (
                  <div className="flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
                        <Check className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="font-serif text-lg text-primary">{t("noahideLesson.lessonComplete")}</p>
                        <p className="text-sm text-muted-foreground">
                          {next ? t("noahideLesson.continueNext") : t("noahideLesson.reachedEnd")}
                        </p>
                      </div>
                    </div>
                    {next ? (
                      <Button asChild size="lg">
                        <Link to={`/seven-laws/${next.slug}`}>
                          {t("noahideLesson.nextLesson")} <ArrowRight className="h-4 w-4" />
                        </Link>
                      </Button>
                    ) : (
                      <Button asChild size="lg">
                        <Link to="/seven-laws">{t("noahideLesson.backCourseHome")}</Link>
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="font-serif text-lg text-primary">{t("noahideLesson.finishedStudying")}</p>
                      <p className="text-sm text-muted-foreground">
                        {next ? t("noahideLesson.markToUnlock") : t("noahideLesson.markToFinish")}
                      </p>
                    </div>
                    <Button size="lg" onClick={handleComplete}>
                      <Check className="h-4 w-4" />
                      {t("noahideLesson.markComplete")}
                    </Button>
                  </div>
                )}

                <div className="mt-8 flex items-center justify-between border-t border-accent/15 pt-6 text-sm">
                  {prev ? (
                    <Link
                      to={`/seven-laws/${prev.slug}`}
                      className="inline-flex items-center gap-2 text-accent hover:text-accent/80"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      <span className="font-serif">{t("noahideLesson.lessonShort", { num: prev.num, title: prev.shortNav })}</span>
                    </Link>
                  ) : (
                    <span />
                  )}
                  {next ? (
                    <Link
                      to={`/seven-laws/${next.slug}`}
                      className="inline-flex items-center gap-2 text-accent hover:text-accent/80"
                    >
                      <span className="font-serif">{t("noahideLesson.lessonShort", { num: next.num, title: next.shortNav })}</span>
                      <ArrowRight className="h-4 w-4" />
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
