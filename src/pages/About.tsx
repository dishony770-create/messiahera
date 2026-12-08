import { Link } from "react-router-dom";
import { Trans, useTranslation } from "react-i18next";
import { Star, Scale } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { SocialLinks } from "@/components/social/SocialLinks";
import { Button, FeatureCard, PageHero, PullQuote, Section } from "@/components/brand";

const About = () => {
  const { t } = useTranslation("pages");
  return (
    <Layout>
      <Seo title={t("about.seoTitle")} description={t("about.seoDescription")} canonicalPath="/about" />

      <PageHero
        eyebrow={t("about.eyebrow")}
        title={
          <Trans
            t={t}
            i18nKey="about.title"
            components={{ em: <em className="bg-brand bg-clip-text pe-1 text-transparent" /> }}
          />
        }
      />

      <Section className="text-center" data-reveal>
        <h2 className="eyebrow mb-6">{t("about.missionTitle")}</h2>
        <PullQuote>{t("about.missionBody")}</PullQuote>
      </Section>

      <Section className="!pt-0">
        <div className="grid gap-6 md:grid-cols-2">
          <FeatureCard icon={Star} tone="sky" title={t("about.prophetTitle")}>
            <p>{t("about.prophetBody")}</p>
          </FeatureCard>
          <FeatureCard icon={Scale} tone="purple" title={t("about.believeTitle")}>
            <p>{t("about.believeBody")}</p>
          </FeatureCard>
        </div>
      </Section>

      <Section tone="band" className="text-center">
        <p className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.24em] text-accent">{t("about.joinTitle")}</p>
        <h2 className="mx-auto mb-5 max-w-2xl font-serif text-3xl font-semibold text-white md:text-5xl">{t("about.joinHeading")}</h2>
        <p className="mx-auto max-w-[660px] leading-7 text-white/90">{t("about.joinBody")}</p>
        <p className="mx-auto my-8 font-serif text-2xl italic md:text-3xl">{t("about.joinItalic")}</p>
        <Button asChild variant="cta">
          <Link to="/contact">
            {t("about.joinCta")} <span aria-hidden className="rtl:rotate-180">→</span>
          </Link>
        </Button>
        <div className="mt-14 border-t border-white/25 pt-10">
          <h3 className="mb-5 font-serif text-2xl font-semibold text-white">{t("about.followTitle")}</h3>
          <SocialLinks variant="pills" />
        </div>
      </Section>
    </Layout>
  );
};

export default About;
