import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { articles } from "@/data/articles";
import { useTrackArticleView } from "@/hooks/use-article-views";
import { supabase } from "@/integrations/supabase/client";
import type { CmsArticle } from "@/lib/cms-articles";
import { Markdown } from "@/components/Markdown";
import { ShareButtons } from "@/components/ShareButtons";
import { renderInline } from "@/data/articles";
import { topics } from "@/data/topics";
import type { TopicSlug } from "@/data/articles";

const ArticleView = () => {
  const { id = "" } = useParams();
  const staticArticle = articles.find((a) => a.id === id);
  const [cmsArticle, setCmsArticle] = useState<CmsArticle | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (staticArticle) {
      setLoaded(true);
      return;
    }
    let active = true;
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
  }, [id, staticArticle]);

  useTrackArticleView(staticArticle?.id ?? cmsArticle?.slug);

  if (!loaded) {
    return (
      <Layout>
        <section className="container py-32 text-center text-sm text-muted-foreground">Loading…</section>
      </Layout>
    );
  }

  if (!staticArticle && !cmsArticle) {
    return (
      <Layout>
        <Seo title="Article not found" description="The article you're looking for could not be found." noindex />
        <section className="container py-32 text-center">
          <h1 className="font-serif text-4xl">Article not found</h1>
          <Link to="/articles" className="mt-6 inline-block text-accent underline">
            Back to Articles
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
        category: staticArticle.category,
        date: staticArticle.date,
        publishedAt: staticArticle.publishedAt,
        slug: staticArticle.id,
        topicSlug: staticArticle.topicSlug,
        renderBody: () => (
          <>
            {staticArticle.body.map((p, i) => {
              const m = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(p.trim());
              if (m) {
                const src = staticArticle.images?.[m[2]];
                if (src) {
                  return (
                    <figure key={i} className="not-prose -mx-4 my-10 overflow-hidden shadow-elegant md:mx-0">
                      <img
                        src={src}
                        alt={m[1]}
                        loading="lazy"
                        width={1600}
                        height={1000}
                        className="h-full w-full object-cover"
                      />
                      {m[1] && (
                        <figcaption className="mt-3 text-center font-sans text-xs uppercase tracking-widest text-muted-foreground">
                          {m[1]}
                        </figcaption>
                      )}
                    </figure>
                  );
                }
              }
              return <p key={i}>{renderInline(p)}</p>;
            })}
          </>
        ),
      }
    : {
        title: cmsArticle!.title,
        excerpt: cmsArticle!.excerpt,
        image: cmsArticle!.image_url || "/placeholder.svg",
        category: cmsArticle!.category,
        date: cmsArticle!.display_date || "",
        publishedAt: cmsArticle!.published_at || cmsArticle!.created_at,
        slug: cmsArticle!.slug,
        topicSlug: (cmsArticle!.topic_slug as TopicSlug | null) ?? undefined,
        renderBody: () => <Markdown source={cmsArticle!.body} />,
      };

  const topic = display.topicSlug ? topics[display.topicSlug] : undefined;
  const backHref = topic ? `/${topic.slug}` : "/articles";
  const backLabel = topic ? `Back to ${topic.title}` : "Back to Articles";

  return (
    <Layout>
      <Seo
        title={display.title}
        description={display.excerpt}
        image={display.image}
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
            author: { "@type": "Organization", name: "MOSHIACHLIFE" },
            publisher: { "@type": "Organization", name: "MOSHIACHLIFE", logo: { "@type": "ImageObject", url: "/og-image.jpg" } },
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
              { "@type": "ListItem", position: 3, name: display.title, item: `/articles/${display.slug}` },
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

          <p className="text-xs uppercase tracking-[0.4em] text-accent">{display.category}</p>
          <h1 className="mt-4 font-serif text-4xl leading-tight md:text-5xl">{display.title}</h1>
          {display.date && (
            <p className="mt-3 font-sans text-xs uppercase tracking-widest text-muted-foreground">{display.date}</p>
          )}
          <div className="gold-divider mt-6 w-24" />
        </div>

        <div className="mx-auto mt-10 max-w-4xl overflow-hidden shadow-elegant">
          <img
            src={display.image}
            alt={display.title}
            width={1536}
            height={1024}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="mx-auto mt-12 max-w-3xl space-y-6 font-serif text-lg leading-relaxed text-foreground/85">
          {display.renderBody()}
        </div>

        <div className="mx-auto mt-12 flex max-w-3xl justify-center">
          <ShareButtons title={display.title} path={`/articles/${display.slug}`} />
        </div>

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
