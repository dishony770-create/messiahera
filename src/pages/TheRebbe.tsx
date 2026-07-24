import { useTranslation } from "react-i18next";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import rebbePortrait from "@/assets/rebbe-portrait.jpg";

type Section = { title: string; paragraphs: string[] };

const TheRebbe = () => {
  const { t } = useTranslation("pages");
  const sections = (t("theRebbe.sections", { returnObjects: true }) as Section[]) ?? [];

  return (
    <Layout>
      <Seo
        title={t("theRebbe.seoTitle")}
        description={t("theRebbe.seoDescription")}
        image={rebbePortrait}
        type="profile"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: "Rabbi Menachem Mendel Schneerson",
          alternateName: "The Lubavitcher Rebbe",
          birthDate: "1902-04-18",
          birthPlace: "Nikolaev, Ukraine",
          jobTitle: "Seventh Rebbe of Chabad-Lubavitch",
          image: rebbePortrait,
        }}
      />
      <section className="container py-20 md:py-28">
        <div className="mx-auto max-w-3xl text-center" data-reveal>
          <p className="text-xs uppercase tracking-[0.4em] text-accent">{t("theRebbe.eyebrow")}</p>
          <h1 className="mt-4 animate-bloom-in font-serif text-5xl md:text-7xl">{t("theRebbe.title")}</h1>
          <p className="mt-2 font-serif text-2xl italic text-burgundy">{t("theRebbe.subtitle")}</p>
          <div className="gold-divider-ornate mx-auto mt-8 w-48" />
        </div>

        <div className="mx-auto mt-16 grid max-w-6xl gap-12 md:grid-cols-[2fr_3fr]">
          <div data-reveal>
            <div className="aspect-[3/4] overflow-hidden bg-muted shadow-elegant transition-shadow duration-500 hover:shadow-glow-gold md:sticky md:top-28">
              <img
                src={rebbePortrait}
                alt={t("theRebbe.imageAlt")}
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
            </div>
          </div>

          <article>
            <p className="text-center font-serif text-sm text-muted-foreground">ב"ה</p>

            {sections.map((s, i) => (
              <div
                key={s.title}
                className={i === 0 ? "mt-6" : "mt-12"}
                data-reveal
              >
                <h2 className="font-serif text-3xl text-primary">{s.title}</h2>
                <div className="gold-divider-ornate mt-3 w-32" />
                <div className="mt-6 space-y-5 font-serif text-lg leading-relaxed text-foreground/85">
                  {s.paragraphs.map((p, idx) => (
                    <p key={idx} className={i === 0 && idx === 0 ? "drop-cap" : undefined}>
                      {p}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </article>
        </div>
      </section>
    </Layout>
  );
};

export default TheRebbe;
