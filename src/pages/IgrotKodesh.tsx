import { ExternalLink, Mail, BookOpen, PenLine, Sparkles, UserCheck, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";

const EXTERNAL_URL = "https://www.igrot.com/english/";

const ICONS: LucideIcon[] = [Sparkles, PenLine, UserCheck, BookOpen, Mail];

type Step = { title: string; desc: string };
type Faq = { q: string; a: string };

const IgrotKodesh = () => {
  const { t } = useTranslation("pages");
  const steps = (t("igrot.steps", { returnObjects: true }) as Step[]) ?? [];
  const faqs = (t("igrot.faq", { returnObjects: true }) as Faq[]) ?? [];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: t("igrot.howTitle"),
      description: t("igrot.seoDescription"),
      step: steps.map((s, i) => ({
        "@type": "HowToStep",
        position: i + 1,
        name: s.title,
        text: s.desc,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <Layout>
      <Seo
        title={t("igrot.seoTitle")}
        description={t("igrot.seoDescription")}
        canonicalPath="/igrot-kodesh"
        jsonLd={jsonLd}
      />

      <section className="relative overflow-hidden py-20 md:py-28">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-[hsl(var(--gold-rich)/0.18)] blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-[hsl(var(--burgundy-rich)/0.18)] blur-3xl"
        />

        <div className="container relative">
          <div className="mx-auto max-w-3xl text-center" data-reveal>
            <Mail className="mx-auto h-10 w-10 text-burgundy animate-float" strokeWidth={1.25} />
            <h1 className="mt-6 font-serif text-5xl md:text-6xl">{t("igrot.title")}</h1>
            <p className="mt-3 font-sans text-xs uppercase tracking-[0.4em] text-accent">
              {t("igrot.eyebrow")}
            </p>
            <div className="gold-divider-ornate mx-auto mt-6 w-48" />
            <p
              className="mt-8 font-serif text-lg italic leading-relaxed text-foreground/85 md:text-xl"
              dangerouslySetInnerHTML={{ __html: t("igrot.intro1") }}
            />
            <p className="mt-6 font-sans text-base leading-relaxed text-foreground/80">
              {t("igrot.intro2")}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-gradient-parchment py-20 md:py-28">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center" data-reveal>
            <p className="text-xs uppercase tracking-[0.4em] text-accent">{t("igrot.howEyebrow")}</p>
            <h2 className="mt-3 font-serif text-4xl md:text-5xl">{t("igrot.howTitle")}</h2>
            <div className="gold-divider mx-auto mt-6 w-24" />
          </div>

          <ol className="relative mx-auto mt-14 max-w-3xl space-y-8">
            <span aria-hidden className="absolute bottom-6 start-7 top-6 w-px bg-gradient-to-b from-accent/70 via-accent/30 to-transparent" />
            {steps.map((s, i) => {
              const Icon = ICONS[i] ?? Sparkles;
              return (
                <li key={s.title} data-reveal className="relative flex gap-5">
                  <div className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-accent bg-burgundy font-serif text-2xl text-burgundy-foreground shadow-elegant">
                    {i + 1}
                  </div>
                  <div className="flex-1 rounded-sm border border-border bg-card/95 p-6 shadow-elegant transition-transform duration-300 hover:-translate-y-0.5">
                    <div className="flex items-center gap-3">
                      <Icon className="h-6 w-6 shrink-0 text-accent" strokeWidth={1.5} aria-hidden="true" />
                      <h3 className="font-serif text-2xl">
                        <span className="sr-only">{t("igrot.step")} {i + 1}: </span>
                        {s.title}
                      </h3>
                    </div>
                    <p className="mt-3 font-sans text-base leading-relaxed text-foreground/85">{s.desc}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="mt-12 text-center">
            <Button asChild size="lg" className="btn-royal border-0 text-burgundy-foreground hover:text-burgundy-foreground">
              <a href={EXTERNAL_URL} target="_blank" rel="noopener noreferrer">
                {t("igrot.ctaButton")}
                <ExternalLink className="ms-2 h-4 w-4" />
              </a>
            </Button>
          </div>
        </div>
      </section>

      <section className="container py-20 md:py-28">
        <div className="mx-auto max-w-2xl text-center" data-reveal>
          <p className="text-xs uppercase tracking-[0.4em] text-accent">{t("igrot.faqEyebrow")}</p>
          <h2 className="mt-3 font-serif text-4xl md:text-5xl">{t("igrot.faqTitle")}</h2>
          <div className="gold-divider mx-auto mt-6 w-24" />
        </div>

        <div className="mx-auto mt-12 max-w-3xl divide-y divide-border border-y border-border">
          {faqs.map((f) => (
            <details key={f.q} className="group py-5" data-reveal>
              <summary className="cursor-pointer list-none font-serif text-xl text-foreground marker:hidden">
                {f.q}
              </summary>
              <p className="mt-3 font-sans text-base leading-relaxed text-foreground/85">{f.a}</p>
            </details>
          ))}
        </div>
      </section>


      <section className="container py-20 md:py-28">
        <div className="mx-auto max-w-2xl text-center" data-reveal>
          <h2 className="font-serif text-4xl md:text-5xl">{t("igrot.ctaTitle")}</h2>
          <div className="gold-divider mx-auto mt-6 w-24" />
          <p className="mt-6 font-serif text-lg italic leading-relaxed text-foreground/80">
            {t("igrot.ctaBody")}
          </p>
          <Button
            asChild
            size="lg"
            className="btn-royal mt-10 border-0 text-burgundy-foreground hover:text-burgundy-foreground"
          >
            <a href={EXTERNAL_URL} target="_blank" rel="noopener noreferrer">
              {t("igrot.ctaButton")}
              <ExternalLink className="ml-2 h-4 w-4" />
            </a>
          </Button>
        </div>
      </section>
    </Layout>
  );
};

export default IgrotKodesh;
