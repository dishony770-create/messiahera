import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { CommunityMembersCounter } from "@/components/CommunityMembersCounter";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ScrollText, Sparkles, Globe, ShieldCheck, ArrowRight } from "lucide-react";
import ogImage from "../../public/og-join.jpg";

const track = (event: string, params: Record<string, unknown> = {}) => {
  if (typeof window !== "undefined" && typeof (window as any).gtag === "function") {
    (window as any).gtag("event", event, params);
  }
};

const CampaignLanding = () => {
  const { t } = useTranslation("pages");
  useEffect(() => {
    track("campaign_landing_view", { page: "/join" });
  }, []);

  const laws = t("campaign.laws", { returnObjects: true }) as { t: string; d: string }[];
  const why = t("campaign.why", { returnObjects: true }) as { t: string; d: string }[];
  const faqs = t("campaign.faqs", { returnObjects: true }) as { q: string; a: string }[];
  const whyIcons = [Globe, ShieldCheck, ScrollText];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Seo
        title={t("campaign.seoTitle")}
        description={t("campaign.seoDescription")}
        canonicalPath="/join"
        image="/og-join.jpg"
        type="website"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
        ]}
      />

      {/* HERO */}
      <section className="relative isolate overflow-hidden">
        <div
          className="absolute inset-0 -z-10"
          style={{
            backgroundImage: `linear-gradient(180deg, hsl(222 60% 6% / 0.92), hsl(222 60% 6% / 0.78)), url(${ogImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
          aria-hidden
        />
        <div className="container mx-auto max-w-4xl px-4 pb-16 pt-24 text-center md:pb-24 md:pt-32">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/40 bg-background/10 px-4 py-1.5 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            <span className="font-sans text-[11px] uppercase tracking-[0.18em] text-accent">
              {t("campaign.heroBadge")}
            </span>
          </div>
          <h1 className="font-serif text-4xl font-semibold leading-tight tracking-tight text-white md:text-6xl">
            {t("campaign.heroTitle")}
            <br />
            <span className="text-accent">{t("campaign.heroTitleAccent")}</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/85 md:text-lg">
            {t("campaign.heroIntro")}
          </p>
          <div className="mt-10 flex flex-col items-center gap-4">
            <Button
              asChild
              size="lg"
              className="btn-royal h-14 px-10 text-base uppercase tracking-widest"
              onClick={() => track("cta_click", { location: "hero" })}
            >
              <Link to="/community/join">
                {t("campaign.heroCta")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <CommunityMembersCounter />
          </div>
        </div>
      </section>

      {/* THE SEVEN LAWS */}
      <section className="container mx-auto max-w-6xl px-4 py-20 md:py-28">
        <div className="mb-14 text-center">
          <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-accent">
            {t("campaign.foundationEyebrow")}
          </p>
          <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-primary md:text-4xl">
            {t("campaign.foundationTitle")}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            {t("campaign.foundationIntro")}
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {laws.map((law, i) => (
            <article
              key={law.t}
              className="group relative rounded-md border border-border bg-card p-6 transition hover:border-accent/60 hover:shadow-[var(--shadow-gold)]"
            >
              <div className="font-serif text-3xl text-accent/70">{String(i + 1).padStart(2, "0")}</div>
              <h3 className="mt-3 font-serif text-lg font-semibold text-primary">{law.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{law.d}</p>
            </article>
          ))}
        </div>
      </section>

      {/* WHY NOW */}
      <section className="bg-secondary/50 py-20 md:py-28">
        <div className="container mx-auto max-w-5xl px-4">
          <div className="mb-14 text-center">
            <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-accent">
              {t("campaign.whyEyebrow")}
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-primary md:text-4xl">
              {t("campaign.whyTitle")}
            </h2>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {why.map((item, i) => {
              const Icon = whyIcons[i] ?? Globe;
              return (
                <div key={item.t} className="text-center">
                  <Icon className="mx-auto mb-4 h-10 w-10 text-accent" />
                  <h3 className="font-serif text-xl font-semibold text-primary">{item.t}</h3>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{item.d}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* QUOTE */}
      <section className="container mx-auto max-w-3xl px-4 py-20 text-center md:py-28">
        <blockquote className="font-serif text-2xl italic leading-relaxed text-primary md:text-3xl">
          {t("campaign.quote")}
        </blockquote>
        <cite className="mt-6 block font-sans text-xs uppercase tracking-[0.22em] text-accent not-italic">
          {t("campaign.quoteCite")}
        </cite>
      </section>

      {/* FAQ */}
      <section className="bg-secondary/50 py-20 md:py-28">
        <div className="container mx-auto max-w-3xl px-4">
          <h2 className="mb-10 text-center font-serif text-3xl font-semibold tracking-tight text-primary md:text-4xl">
            {t("campaign.faqTitle")}
          </h2>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((f, i) => (
              <AccordionItem key={f.q} value={`item-${i}`}>
                <AccordionTrigger className="text-left font-serif text-lg">{f.q}</AccordionTrigger>
                <AccordionContent className="text-base leading-relaxed text-muted-foreground">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative isolate overflow-hidden bg-primary py-24 text-center text-primary-foreground md:py-32">
        <div
          className="absolute inset-0 -z-10 opacity-30"
          style={{ background: "var(--gradient-radial-glow)" }}
          aria-hidden
        />
        <div className="container mx-auto max-w-3xl px-4">
          <h2 className="font-serif text-3xl font-semibold leading-tight md:text-5xl">
            {t("campaign.finalTitle")} <span className="text-[hsl(var(--accent))]">{t("campaign.finalTitleAccent")}</span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-white/80 md:text-lg">
            {t("campaign.finalIntro")}
          </p>
          <Button
            asChild
            size="lg"
            className="btn-royal mt-10 h-14 px-10 text-base uppercase tracking-widest"
            onClick={() => track("cta_click", { location: "footer" })}
          >
            <Link to="/community/join">
              {t("campaign.finalCta")}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <p className="mt-6 text-xs uppercase tracking-widest text-white/50">
            {t("campaign.finalSub")}
          </p>
        </div>
      </section>

      {/* MINIMAL FOOTER */}
      <footer className="border-t border-border bg-background py-8 text-center">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} MESSIAHERA ·{" "}
          <Link to="/" className="hover:text-accent">
            {t("campaign.footerMain")}
          </Link>{" "}
          ·{" "}
          <Link to="/about" className="hover:text-accent">
            {t("campaign.footerAbout")}
          </Link>{" "}
          ·{" "}
          <Link to="/contact" className="hover:text-accent">
            {t("campaign.footerContact")}
          </Link>
        </p>
      </footer>
    </div>
  );
};

export default CampaignLanding;
