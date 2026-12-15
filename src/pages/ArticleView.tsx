import { plainIntro } from "@/lib/seo-titles";
import { usePageSeo } from "@/hooks/use-page-seo";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { articles } from "@/data/articles";
import { useArticleViewCounts } from "@/hooks/use-article-views";
import { supabase } from "@/integrations/supabase/client";
import { useTranslation } from "react-i18next";
import { getContentTypeLabel, type CmsArticle, type CmsContentType } from "@/lib/cms-articles";

import { Markdown } from "@/components/Markdown";
import { ShareButtons } from "@/components/ShareButtons";
import { LikeButton } from "@/components/LikeButton";
import { ArticleCard } from "@/components/ArticleCard";
import { useAllArticles } from "@/hooks/use-all-articles";
import { renderInline } from "@/data/articles";
import { topics } from "@/data/topics";
import type { TopicSlug } from "@/data/articles";
import { articleReadingMinutes } from "@/lib/reading-time";
import { Clock } from "lucide-react";
import { extractFootnotes, FootnotesList } from "@/components/Footnotes";
import { useQuery } from "@tanstack/react-query";
import { autoLink } from "@/components/AutoLink";
import { articleQuestions, linkContext } from "@/lib/internal-links";
import { qaPath } from "@/lib/qa-stats";

const ArticleView = () => {
  const { i18n, t } = useTranslation("pages");
  const { id = "" } = useParams();
  const pageMetadata = usePageSeo(`/articles/${id}`);
  const [cmsArticle, setCmsArticle] = useState<CmsArticle | null>(null);
  const [loaded, setLoaded] = useState(false);
  const english = i18n.language.startsWith("en");
  // Published questions, to connect each English article with its Q&A topic.
  const { data: questions = [] } = useQuery({
    queryKey: ["qa-article-links"],
    enabled: english,
    staleTime: 300000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("qa_items")
        .select("id,slug,question,short_title")
        .eq("published", true)
        .order("created_at", { ascending: false })
        .range(0, 499);
      if (error) throw error;
      return data ?? [];
    },
  });


  useEffect(() => {
    let active = true;
    // Reset state immediately so we never render a previous article's content (image, title, etc.)
    // while the new article is being fetched.
    setCmsArticle(null);
    setLoaded(false);
    supabase
      .from("cms_articles")
      .select("*")
      .eq("slug", id)
      .eq("status", "published")
      .maybeSingle()
      .then(({ data }) => {
        if (active) {
          setCmsArticle((data as CmsArticle) ?? null);
          setLoaded(true);
        }
      });
    return () => {
      active = false;
    };
  }, [id]);

  // Fall back to bundled static article only when CMS has no published version.
  const staticArticle = !cmsArticle ? articles.find((a) => a.id === id) : undefined;


  const currentId = staticArticle?.id ?? cmsArticle?.slug ?? id;
  const { all: allArticles } = useAllArticles();
  const { counts: viewCounts } = useArticleViewCounts();
  const recommendations = (() => {
    const pool = allArticles.filter((a) => a.id !== currentId);
    if (pool.length === 0) return [];
    const newest = [...pool].sort(
      (a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt),
    );
    const byViews = [...pool].sort(
      (a, b) => (viewCounts[b.id] ?? 0) - (viewCounts[a.id] ?? 0),
    );
    const picks: typeof pool = [];
    const seen = new Set<string>();
    const add = (a: (typeof pool)[number] | undefined) => {
      if (a && !seen.has(a.id)) {
        seen.add(a.id);
        picks.push(a);
      }
    };
    add(newest[0]);
    add(newest[1]);
    const topPopular = byViews.find((a) => (viewCounts[a.id] ?? 0) > 0);
    add(topPopular);
    for (const a of newest) {
      if (picks.length >= 3) break;
      add(a);
    }
    return picks.slice(0, 3);
  })();


  if (!loaded) {
    return (
      <Layout>
        <section className="container py-32 text-center text-sm text-muted-foreground">{t("articleView.loading")}</section>
      </Layout>
    );
  }

  if (!staticArticle && !cmsArticle) {
    return (
      <Layout>
        <Seo title={t("articleView.notFoundTitle")} description={t("articleView.notFoundDesc")} noindex />
        <section className="container py-32 text-center">
          <h1 className="font-serif text-4xl">{t("articleView.notFoundHeading")}</h1>
          <Link to="/articles" className="mt-6 inline-block text-accent underline">
            {t("articleView.backToArticles")}
          </Link>
        </section>
      </Layout>
    );
  }

  const display = staticArticle
    ? {
        title: staticArticle.title,
        excerpt: staticArticle.excerpt,
        image: staticArticle.image,
        imageCaption: null as string | null,
        category: staticArticle.category,
        contentType: undefined as CmsContentType | undefined,

        date: staticArticle.date,
        publishedAt: staticArticle.publishedAt,
        slug: staticArticle.id,
        topicSlug: staticArticle.topicSlug,
        editorName: null as string | null,
        gallery: [] as string[],
        renderBody: () => {
          const imageRe = /^!\[([^\]]*)\]\(([^)]+)\)$/;
          const { content: bodyContent, notes } = extractFootnotes(staticArticle.body);
          const links = linkContext(`/articles/${staticArticle.id}`, english);
          const imageIdxs = bodyContent
            .map((p, i) => (imageRe.test(p.trim()) ? i : -1))
            .filter((i) => i >= 0);
          const firstImg = imageIdxs[0];
          const lastImg = imageIdxs[imageIdxs.length - 1];
          let imgSeen = -1;
          return (
            <>
              {bodyContent.map((p, i) => {
                const m = imageRe.exec(p.trim());
                if (m) {
                  const src = staticArticle.images?.[m[2]];
                  if (src) {
                    imgSeen++;
                    const isAnchor = imageIdxs.length > 1 && (i === firstImg || i === lastImg);
                    const floatSide = imgSeen % 2 === 0 ? "md:float-right md:ml-8" : "md:float-left md:mr-8";
                    const wrapperClass = isAnchor
                      ? "my-8 mx-auto w-full max-w-sm md:max-w-md"
                      : `my-6 mx-auto w-full max-w-sm md:max-w-none md:w-72 lg:w-80 md:my-2 md:mb-4 ${floatSide}`;
                    return (
                      <figure key={i} className={`not-prose ${wrapperClass}`}>
                        <div className="article-image-inline overflow-hidden border border-[hsl(var(--gold-rich)/0.25)] shadow-md">
                          <img
                            src={src}
                            alt={m[1]}
                            loading="lazy"
                            width={1600}
                            height={1000}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        {m[1] && m[1].replace(/[\u200B-\u200D\uFEFF\s]/g, '').length > 0 && (
                          <figcaption className="mt-2 text-center font-serif text-[11px] italic leading-snug text-muted-foreground">
                            {m[1]}
                          </figcaption>
                        )}
                      </figure>
                    );
                  }
                }
                return <p key={i}>{autoLink(renderInline(p), links)}</p>;
              })}
              <div className="clear-both" />
              <FootnotesList notes={notes} />
            </>
          );
        },
      }
    : {
        title: cmsArticle!.title,
        excerpt: cmsArticle!.excerpt,
        image: cmsArticle!.image_url || "/placeholder.svg",
        imageCaption: cmsArticle!.image_caption ?? null,
        category: cmsArticle!.category,
        contentType: cmsArticle!.content_type as CmsContentType | undefined,

        date: cmsArticle!.display_date || "",
        publishedAt: cmsArticle!.published_at || cmsArticle!.created_at,
        slug: cmsArticle!.slug,
        topicSlug: (cmsArticle!.topic_slug as TopicSlug | null) ?? undefined,
        editorName: cmsArticle!.editor_name ?? null,
        gallery: [] as string[],
        renderBody: () => <Markdown source={cmsArticle!.body} autoLinks />,
      };

  const topicQuestions = english ? articleQuestions(display, questions) : [];
  const topic = display.topicSlug ? topics[display.topicSlug] : undefined;
  const backHref = topic ? `/${topic.slug}` : "/articles";
  const backLabel = topic ? t("articleView.backToTopic", { topic: topic.title }) : t("articleView.backToArticles");

  return (
    <Layout>
      <Seo
        title={cmsArticle?.seo_title?.trim() || display.title}
        description={cmsArticle?.meta_description?.trim() || plainIntro(display.excerpt || cmsArticle?.body || "").slice(0,150)}
        image={cmsArticle?.og_image?.trim() || display.image}
        type="article"
        canonicalPath={`/articles/${display.slug}`}
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: display.title,
            description: display.excerpt,
            image: display.image,
            articleSection: display.category,
            datePublished: display.publishedAt,
            dateModified: display.publishedAt,
            author: { "@type": "Organization", name: "MESSIAHERA" },
            publisher: { "@type": "Organization", name: "MESSIAHERA", logo: { "@type": "ImageObject", url: "/og-image.jpg" } },
            mainEntityOfPage: `/articles/${display.slug}`,
            inLanguage: "en-US",
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "/" },
              ...(topic
                ? [{ "@type": "ListItem", position: 2, name: topic.title, item: `/${topic.slug}` }]
                : [{ "@type": "ListItem", position: 2, name: "Articles", item: "/articles" }]),
              { "@type": "ListItem", position: 3, name: cmsArticle?.short_title?.trim() || pageMetadata?.short_title?.trim() || display.title, item: `/articles/${display.slug}` },
            ],
          },
        ]}
      />
      <article className="container py-16 md:py-24">
        <div className="mx-auto max-w-3xl">
          <Button variant="ghost" asChild className="mb-8 -ml-3">
            <Link to={backHref}>
              <ArrowLeft className="mr-1 h-4 w-4" />
              {backLabel}
            </Link>
          </Button>

          <p className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.4em] text-accent">
            <span>{display.category}</span>
            {display.contentType && (
              <span className="rounded-full border border-[hsl(var(--gold-rich)/0.5)] bg-[hsl(var(--gold-rich)/0.1)] px-2 py-0.5 text-[10px] tracking-wider text-[hsl(var(--gold-deep))]">
                {getContentTypeLabel(display.contentType, i18n.language)}
              </span>
            )}
          </p>

          <h1 className="mt-4 text-balance font-serif text-4xl leading-tight md:text-5xl">{display.title}</h1>
          {display.date && (
            <p className="mt-3 font-sans text-xs uppercase tracking-widest text-muted-foreground">{display.date}</p>
          )}
          {display.editorName && (
            <p className="mt-2 font-sans text-xs uppercase tracking-widest text-muted-foreground">
              {t("articleView.editedBy")} <span className="text-accent">{display.editorName}</span>
            </p>
          )}
          {(() => {
            const minutes = articleReadingMinutes(
              staticArticle ?? (cmsArticle ? { body: cmsArticle.body } : null),
            );
            return (
              <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-xs uppercase tracking-widest text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {t("articleView.minRead", { count: minutes })}
                </span>

              </p>
            );
          })()}
          <div className="gold-divider mt-6 w-24" />
          <div className="mt-6">
            <ShareButtons title={display.title} path={`/articles/${display.slug}`} />
          </div>
        </div>

        <div className="article-image-hero mx-auto mt-10 max-w-4xl overflow-hidden shadow-elegant">
          <img
            key={display.image}
            src={display.image}
            alt={display.title}
            width={1536}
            height={1024}
            loading="eager"
            decoding="async"
            // @ts-ignore — valid HTML attribute, not yet in React types
            fetchpriority="high"
            className="h-full w-full object-cover"
          />
        </div>
        {display.imageCaption && (
          <p className="mx-auto mt-3 max-w-4xl text-center font-serif text-sm italic text-muted-foreground">
            {display.imageCaption}
          </p>
        )}

        <div className="mx-auto mt-12 max-w-3xl space-y-6 font-serif text-lg leading-relaxed text-foreground/85">
          {display.renderBody()}
        </div>

        {display.gallery && display.gallery.length > 0 && (
          <div className="mx-auto mt-16 max-w-4xl">
            <p className="text-center text-xs uppercase tracking-[0.4em] text-accent">{t("articleView.gallery")}</p>
            <div className="gold-divider mx-auto mt-4 w-16" />
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              {display.gallery.map((src, i) => (
                <div key={src} className="overflow-hidden border border-[hsl(var(--gold-rich)/0.25)] shadow-md">
                  <img
                    src={src}
                    alt={`${display.title} — image ${i + 1}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </div>
              ))}
            </div>
          </div>
        )}


        <div className="mx-auto mt-12 flex max-w-3xl flex-wrap items-center justify-center gap-4">
          <LikeButton articleId={display.slug} />
          <ShareButtons title={display.title} path={`/articles/${display.slug}`} />
        </div>

        {topicQuestions.length > 0 && (
          <section aria-labelledby="article-questions" className="card-brand mx-auto mt-16 max-w-3xl rounded-3xl p-6 sm:p-8">
            <p className="eyebrow">Questions &amp; Answers</p>
            <h2 id="article-questions" className="mt-2 font-serif text-2xl md:text-3xl">Questions on this topic</h2>
            <ul className="mt-5 grid gap-2">
              {topicQuestions.map((q) => (
                <li key={q.id}>
                  <Link
                    to={qaPath(q)}
                    className="flex min-h-11 items-center justify-between gap-3 rounded-2xl border border-border bg-background px-4 py-3 text-start font-medium transition-colors hover:border-primary/40 hover:text-primary"
                  >
                    <span>{q.short_title?.trim() || q.question}</span>
                    <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-primary rtl:rotate-180" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {recommendations.length > 0 && (
          <div className="mx-auto mt-20 max-w-4xl">
            <div className="text-center">
              <p className="text-xs uppercase tracking-[0.4em] text-accent">{t("articleView.continueReading")}</p>
              <h2 className="mt-3 font-serif text-2xl md:text-3xl">{t("articleView.moreFromLibrary")}</h2>
              <div className="gold-divider mx-auto mt-4 w-16" />
            </div>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {recommendations.map((a) => (
                <Link
                  key={a.id}
                  to={a.href}
                  className="group block border-t border-[hsl(var(--gold-rich)/0.3)] pt-4 transition-colors"
                >
                  {(a.category || a.contentType) && (
                    <p className="flex flex-wrap items-center gap-1.5 text-[10px] uppercase tracking-[0.3em]">
                      {a.category && <span className="text-accent">{a.category}</span>}
                      {a.contentType && (
                        <span className="rounded-full border border-[hsl(var(--gold-rich)/0.5)] bg-[hsl(var(--gold-rich)/0.1)] px-1.5 py-0.5 tracking-wider text-[hsl(var(--gold-deep))]">
                          {getContentTypeLabel(a.contentType as CmsContentType, i18n.language)}
                        </span>
                      )}
                    </p>
                  )}

                  <h3 className="mt-2 font-serif text-base leading-snug line-clamp-2 transition-colors group-hover:text-burgundy-rich">
                    {a.title}
                  </h3>
                  {a.date && (
                    <p className="mt-2 font-sans text-[10px] uppercase tracking-widest text-muted-foreground">{a.date}</p>
                  )}
                </Link>
              ))}
            </div>
          </div>
        )}



        <div className="mx-auto mt-12 max-w-3xl text-center">
          <Button asChild variant="outline">
            <Link to={backHref}>
              <ArrowLeft className="mr-1 h-4 w-4" />
              {backLabel}
            </Link>
          </Button>
        </div>
      </article>
    </Layout>
  );
};

export default ArticleView;
