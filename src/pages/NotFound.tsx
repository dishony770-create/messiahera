import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";

const NotFound = () => {
  const location = useLocation();
  const { t } = useTranslation("pages");

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <Layout>
      <Seo title={t("notFound.seoTitle")} description={t("notFound.seoDescription")} noindex />
      <section
        className="container flex min-h-[60vh] flex-col items-center justify-center py-20 text-center"
        aria-labelledby="notfound-heading"
      >
        <p className="text-xs uppercase tracking-[0.4em] text-accent">{t("notFound.code")}</p>
        <h1 id="notfound-heading" className="mt-4 font-serif text-5xl md:text-6xl">
          {t("notFound.title")}
        </h1>
        <div className="gold-divider mx-auto mt-6 w-24" />
        <p className="mt-6 max-w-md font-serif text-lg leading-relaxed text-foreground/80">
          {t("notFound.body")}
        </p>
        <Link
          to="/"
          className="mt-8 inline-block rounded-sm border border-accent px-6 py-3 font-sans text-xs uppercase tracking-widest text-accent transition-colors hover:bg-accent hover:text-accent-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {t("notFound.returnHome")}
        </Link>
      </section>
    </Layout>
  );
};

export default NotFound;
