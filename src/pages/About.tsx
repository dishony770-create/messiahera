import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { SOCIAL_LINKS, SocialIcon } from "@/components/social/SocialLinks";

const label = "mb-3 text-xs font-semibold uppercase tracking-[0.22em]";

const About = () => {
  const { t } = useTranslation("pages");
  const cards = [
    { title: t("about.prophetTitle"), body: t("about.prophetBody"), alt: false, d: "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7L12 3z" },
    { title: t("about.believeTitle"), body: t("about.believeBody"), alt: true, d: "M12 3v18M5 7h14M5 7l-3 7a3 3 0 0 0 6 0L5 7zm14 0l-3 7a3 3 0 0 0 6 0l-3-7zM8 21h8" },
  ];
  return (
    <Layout>
      <Seo title={t("about.seoTitle")} description={t("about.seoDescription")} canonicalPath="/about" />
      <div className="vision-theme bg-[var(--v-bg)] text-[var(--v-text)]">
        <div className="v-hero py-20 text-center md:py-32">
          <div className="container">
            <span className="mb-6 inline-block rounded-full border border-[var(--v-border)] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--v-purple-deep)] shadow-sm">
              {t("about.eyebrow")}
            </span>
            <h1 className="mx-auto max-w-[16ch] font-serif text-[2.6rem] font-bold leading-[1.05] md:text-7xl">{t("about.title")}</h1>
            <div aria-hidden className="mt-8 flex items-center justify-center gap-4 text-[var(--v-yellow)]">
              <span className="h-[3px] w-20 rounded bg-gradient-to-r from-transparent to-[var(--v-sky)]" />◆
              <span className="h-[3px] w-20 rounded bg-gradient-to-l from-transparent to-[var(--v-purple)]" />
            </div>
          </div>
        </div>

        <section className="container py-16 text-center md:py-24" data-reveal>
          <h2 className={`${label} text-[var(--v-purple)]`}>{t("about.missionTitle")}</h2>
          <p className="mx-auto max-w-[840px] font-serif text-xl font-medium leading-relaxed md:text-3xl">
            <span aria-hidden className="block text-7xl leading-[.6] text-[var(--v-yellow)]">“</span>
            {t("about.missionBody")}
          </p>
        </section>

        <section className="container grid gap-6 pb-16 md:grid-cols-2 md:pb-24">
          {cards.map((c) => (
            <article key={c.title} className={`v-card p-7 md:p-10 ${c.alt ? "alt" : ""}`} data-reveal>
              <div className={`mb-5 grid h-14 w-14 place-items-center rounded-2xl p-3 ${c.alt ? "bg-[#ede4ff] text-[var(--v-purple)]" : "bg-[#dff6fc] text-[var(--v-sky-deep)]"}`} aria-hidden>
                <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={c.d} /></svg>
              </div>
              <h2 className="mb-3 font-serif text-2xl font-semibold md:text-3xl">{c.title}</h2>
              <p className="leading-relaxed text-[var(--v-muted)]">{c.body}</p>
            </article>
          ))}
        </section>

        <section className="v-join py-16 text-center text-white md:py-24">
          <div className="container" data-reveal>
            <p className={`${label} text-[var(--v-yellow)]`}>{t("about.joinTitle")}</p>
            <h2 className="mx-auto mb-5 max-w-2xl font-serif text-3xl font-semibold md:text-4xl">{t("about.joinHeading")}</h2>
            <p className="mx-auto max-w-[660px] leading-relaxed text-white/90">{t("about.joinBody")}</p>
            <p className="mx-auto my-8 font-serif text-2xl italic md:text-3xl">{t("about.joinItalic")}</p>
            <Link to="/contact" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--v-yellow)] px-8 py-3 font-semibold text-[var(--v-text)] transition-transform hover:-translate-y-0.5">
              {t("about.joinCta")} <span aria-hidden className="rtl:rotate-180">→</span>
            </Link>

            <div className="mt-14 border-t border-white/25 pt-10">
              <h3 className="mb-5 font-serif text-2xl font-semibold">{t("about.followTitle")}</h3>
              <div className="flex flex-wrap justify-center gap-3">
                {SOCIAL_LINKS.map((s) => (
                  <a key={s.key} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`MESSIAHera on ${s.label}`}
                    className={`v-social ${s.key} inline-flex min-h-12 items-center gap-3 rounded-full px-6 py-3 font-semibold`}>
                    <SocialIcon path={s.path} className="h-[22px] w-[22px]" />
                    {s.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default About;
