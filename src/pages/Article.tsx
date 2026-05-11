import { Link, useParams } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { getArticle } from "@/data/topics";

const Article = () => {
  const { topic: topicSlug = "", id = "" } = useParams();
  const found = getArticle(topicSlug, id);

  if (!found) {
    return (
      <Layout>
        <Seo title="Article not found" description="The article you're looking for could not be found." noindex />
        <section className="container py-32 text-center">
          <h1 className="font-serif text-4xl">Article not found</h1>
          <Link to="/" className="mt-6 inline-block text-accent underline">
            Return home
          </Link>
        </section>
      </Layout>
    );
  }

  const { topic, article } = found;

  return (
    <Layout>
      <Seo
        title={article.title}
        description={article.excerpt}
        image={article.image}
        type="article"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: article.title,
          description: article.excerpt,
          image: article.image,
          articleSection: topic.title,
          datePublished: article.publishedAt,
          dateModified: article.publishedAt,
          author: { "@type": "Organization", name: "Geulah — The Redemption" },
          publisher: { "@type": "Organization", name: "Geulah — The Redemption", logo: { "@type": "ImageObject", url: "/og-image.jpg" } },
          inLanguage: "en-US",
        }}
      />
      <article className="container py-16 md:py-24">
        <div className="mx-auto max-w-3xl">
          <Button variant="ghost" asChild className="mb-8 -ml-3">
            <Link to={`/${topic.slug}`}>
              <ArrowLeft className="mr-1 h-4 w-4" />
              Back to {topic.title}
            </Link>
          </Button>

          <p className="text-xs uppercase tracking-[0.4em] text-accent">{topic.eyebrow}</p>
          <h1 className="mt-4 font-serif text-4xl leading-tight md:text-5xl">{article.title}</h1>
          {article.date && (
            <p className="mt-3 font-sans text-xs uppercase tracking-widest text-foreground/50">
              {article.date}
            </p>
          )}
          <div className="gold-divider mt-6 w-24" />
        </div>

        <div className="mx-auto mt-10 max-w-4xl overflow-hidden shadow-elegant">
          <img
            src={article.image}
            alt={article.title}
            width={1536}
            height={1024}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="mx-auto mt-12 max-w-3xl font-serif text-lg leading-relaxed text-foreground/85">
          {article.body.split(/\n\n+/).map((para, i) => {
            const isHeading = /^[A-Z0-9 '\-—,]+$/.test(para.trim()) && para.trim().length < 60;
            if (isHeading) {
              return (
                <h2
                  key={i}
                  className="mt-12 font-serif text-2xl uppercase tracking-[0.2em] text-burgundy"
                >
                  {para.trim()}
                </h2>
              );
            }
            return (
              <p key={i} className="mt-6 whitespace-pre-line">
                {para}
              </p>
            );
          })}
        </div>

        <div className="mx-auto mt-16 max-w-3xl text-center">
          <Button asChild variant="outline">
            <Link to={`/${topic.slug}`}>
              <ArrowLeft className="mr-1 h-4 w-4" />
              Back to {topic.title}
            </Link>
          </Button>
        </div>
      </article>
    </Layout>
  );
};

export default Article;
