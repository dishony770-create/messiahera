import { useTranslation } from "react-i18next";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";

const About = () => {
  const { t } = useTranslation("pages");
  return (
    <Layout>
      <Seo
        title={t("about.seoTitle")}
        description={t("about.seoDescription")}
        canonicalPath="/about"
      />
      <section className="container py-20 md:py-28">
        <div className="mx-auto max-w-3xl text-center" data-reveal>
          <p className="text-xs uppercase tracking-[0.4em] text-accent">{t("about.eyebrow")}</p>
          <h1 className="mt-4 animate-bloom-in font-serif text-5xl md:text-6xl">{t("about.title")}</h1>
          <div className="gold-divider-ornate mx-auto mt-8 w-48" />
        </div>

        <div className="mx-auto mt-12 max-w-2xl space-y-10 font-serif text-lg leading-relaxed text-foreground/85">
          <div data-reveal>
            <h2 className="font-serif text-3xl text-burgundy">{t("about.missionTitle")}</h2>
            <div className="gold-divider mt-3 w-16" />
            <p className="drop-cap mt-4">{t("about.missionBody")}</p>
          </div>

          <div data-reveal>
            <h2 className="font-serif text-3xl text-burgundy">{t("about.prophetTitle")}</h2>
            <div className="gold-divider mt-3 w-16" />
            <p className="mt-4">{t("about.prophetBody")}</p>
          </div>

          <div data-reveal>
            <h2 className="font-serif text-3xl text-burgundy">{t("about.believeTitle")}</h2>
            <div className="gold-divider mt-3 w-16" />
            <p className="mt-4">{t("about.believeBody")}</p>
          </div>

          <div data-reveal>
            <h2 className="font-serif text-3xl text-burgundy">{t("about.joinTitle")}</h2>
            <div className="gold-divider mt-3 w-16" />
            <p className="mt-4">{t("about.joinBody")}</p>
            <p className="mt-6 text-center font-serif text-xl italic text-burgundy-rich">
              {t("about.joinItalic")}
            </p>
            <div className="mt-8 flex justify-center">
              <a
                href="/contact"
                className="btn-royal inline-flex items-center justify-center rounded-sm border-0 px-6 py-3 font-sans text-xs uppercase tracking-[0.3em] text-burgundy-foreground"
              >
                {t("about.joinCta")}
              </a>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default About;
