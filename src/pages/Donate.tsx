import { useTranslation } from "react-i18next";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Heart } from "lucide-react";

const Donate = () => {
  const { t } = useTranslation("pages");
  return (
    <Layout>
      <Seo
        title={t("donate.seoTitle")}
        description={t("donate.seoDescription")}
        canonicalPath="/donate"
      />
      <section className="container py-20 md:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <Heart className="mx-auto h-10 w-10 text-burgundy" strokeWidth={1.25} />
          <h1 className="mt-6 font-serif text-5xl md:text-6xl">{t("donate.title")}</h1>
          <div className="gold-divider mx-auto mt-6 w-24" />
          <p className="mt-6 font-serif text-lg italic leading-relaxed text-foreground/80">
            {t("donate.body")}
          </p>
        </div>
      </section>
    </Layout>
  );
};

export default Donate;
