import { useEffect, useRef, useState } from "react";
import { LawLineIcon } from "@/components/home/LawLineIcon";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, Crown, Star, Scroll, MessageCircle } from "lucide-react";
import { SevenSeventyIcon } from "@/components/SevenSeventyIcon";
import { NoahideFaq } from "@/components/home/NoahideFaq";
import { QuestionBox } from "@/components/qa/QuestionBox";

import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { HeroCollage } from "@/components/home/HeroCollage";
import { Button as BrandButton } from "@/components/brand";

import { useReveal } from "@/hooks/use-reveal";
import { useSiteSetting } from "@/hooks/use-site-setting";


const revealCls = (on: boolean) =>
  `transition-all duration-1000 ease-out ${on ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`;

const noahideLawSlugs = [
  "belief-in-god",
  "respect-god",
  "respect-life",
  "respect-property",
  "respect-family",
  "respect-creatures",
  "judicial-system",
];

import { useAllArticles } from "@/hooks/use-all-articles";
import { useIsMobile } from "@/hooks/use-mobile";

const HOME_ARTICLES_MAX_LOADS = 5;

const Index = () => {
  const { t } = useTranslation("home");
  const { t: tc } = useTranslation("common");
  const { t: tsh } = useTranslation("startHere");
  const { t: tno } = useTranslation("noahide");
  const { i18n } = useTranslation();
  const isRtl = i18n.dir() === "rtl";

  // Translated, memoizable arrays derived from i18n resources
  const noahideLaws = (tno("laws", { returnObjects: true }) as Array<{
    title: string;
    short: string;
    full: string;
  }>) || [];

  const startHere = [
    { icon: Crown, title: tsh("rebbe.title"), desc: tsh("rebbe.desc"), to: "/the-rebbe" },
    { icon: Star, title: tsh("moshiach.title"), desc: tsh("moshiach.desc"), to: "/moshiach" },
    { icon: Scroll, title: tsh("sevenLaws.title"), desc: tsh("sevenLaws.desc"), to: "/seven-laws" },
    { icon: SevenSeventyIcon, title: tsh("770.title"), desc: tsh("770.desc"), to: "/770" },
    { icon: BookOpen, title: tsh("read.title"), desc: tsh("read.desc"), to: "/articles" },
  ];

  const [openLaw, setOpenLaw] = useState<number | null>(null);
  
  const active = openLaw !== null ? noahideLaws[openLaw] : null;
  const { all: allArticles } = useAllArticles();
  const isMobile = useIsMobile();

  // Each load adds the same number that's initially shown — sized to the device.
  const step = isMobile ? 4 : 6;
  const [loadCount, setLoadCount] = useState(0);
  const visibleCount = step * (1 + loadCount);
  const visibleArticles = allArticles.slice(0, visibleCount);
  const hasMore = visibleCount < allArticles.length && loadCount < HOME_ARTICLES_MAX_LOADS;

  // Smooth scroll-reveal for the welcome → join CTA flow
  const welcomeReveal = useReveal<HTMLElement>();
  const yechiReveal = useReveal<HTMLElement>();

  // Start Here carousel — 4 per view on desktop, 1 per view on mobile (swipeable)
  const total = startHere.length;
  const perView = isMobile ? 1 : 4;
  const maxIdx = Math.max(0, total - perView);
  const [startIdx, setStartIdx] = useState(0);
  useEffect(() => {
    setStartIdx((i) => Math.min(i, maxIdx));
  }, [maxIdx]);
  const advance = () => setStartIdx((i) => Math.min(i + 1, maxIdx));
  const retreat = () => setStartIdx((i) => Math.max(i - 1, 0));
  // Touch swipe for mobile
  const touchStartX = useRef<number | null>(null);
  const onTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX; };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 40) { dx < 0 ? advance() : retreat(); }
    touchStartX.current = null;
  };

  return (
    <Layout>
      <Seo
        title={t("seoTitle")}
        description={t("seoDesc")}
        canonicalPath="/"
        image="/og-image.jpg"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            "@id": "https://messiahera.com/#organization",
            name: "MESSIAHERA",
            url: "https://messiahera.com/",
            logo: "https://messiahera.com/favicon-512.png",
            sameAs: [] as string[],
          },
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            "@id": "https://messiahera.com/#website",
            url: "https://messiahera.com/",
            name: "MESSIAHERA",
            publisher: { "@id": "https://messiahera.com/#organization" },
            inLanguage: ["en", "fr", "he"],
          },
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "The Seven Noahide Laws",
            itemListElement: noahideLawSlugs.map((slug, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: `https://messiahera.com/seven-laws/${slug}`,
              name: noahideLaws[i]?.title ?? slug,
            })),
          },
        ]}
      />
      <HeroCollage />

      {/* Hero text + CTAs — now below the image, on the white surface */}
      <section className="container pt-12 pb-6 text-center md:pt-16 md:pb-8">
        <p className="eyebrow mb-4 animate-fade-in">{t("heroEyebrow")}</p>
        <h1 className="mx-auto max-w-4xl animate-bloom-in font-serif text-4xl font-bold leading-[1.05] text-foreground md:text-6xl lg:text-7xl">
          {(() => {
            const line = t("heroH1Line2");
            const k = line.lastIndexOf(" ");
            return (
              <>
                {t("heroH1Line1")} {line.slice(0, k + 1)}
                <em className="bg-brand bg-clip-text pe-1 text-transparent">{line.slice(k + 1)}</em>
              </>
            );
          })()}
        </h1>
        <p
          className="mx-auto mt-6 max-w-2xl animate-fade-in text-lg leading-relaxed text-muted-foreground md:mt-8 md:text-xl"
          style={{ animationDelay: "0.4s", animationFillMode: "both" }}
        >
          {t("heroSubtitle")}
        </p>
        <div
          className="mt-8 flex animate-fade-in flex-wrap items-center justify-center gap-3 md:mt-10"
          style={{ animationDelay: "0.7s", animationFillMode: "both" }}
        >
          <BrandButton asChild variant="cta">
            <a href="#start-here">{t("heroCtaStart")} <span aria-hidden="true">↓</span></a>
          </BrandButton>
          <BrandButton asChild variant="ghost">
            <Link to="/seven-laws">{t("heroCtaLaws")}</Link>
          </BrandButton>
        </div>
      </section>

      {/* Ask a question — directly under the main heading, before The Tidings */}
      <section aria-label="Ask a question" className="container pb-2 pt-2 md:pt-3">
        <QuestionBox />
        <div className="mt-5 flex justify-center">
          <Button asChild size="lg" className="min-h-12 gap-2 rounded-full px-6 shadow-soft">
            <Link to="/qa">
              <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              {t("browseQa")}
              <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Start Here */}
      <section id="start-here" className="scroll-mt-20 py-14 md:py-24">
        <div className="mx-auto max-w-[1080px] px-5">
          <div className="reveal-up mx-auto mb-8 max-w-[720px] text-center md:mb-12">
            <p className="eyebrow mb-3">{t("startHereEyebrow")}</p>
            <h2 className="font-serif text-3xl font-semibold md:text-5xl">{t("startHereH2")}</h2>
          </div>
          <div className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-6 pt-1 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-6 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden">
            {startHere.map((s, i) => {
              const even = i % 2 === 1;
              return (
                <Link
                  key={s.to}
                  to={s.to}
                  className={`card-brand ${even ? "card-alt" : ""} group flex w-[78%] max-w-[340px] shrink-0 snap-center flex-col p-7 lg:w-auto lg:max-w-none ${i < 2 ? "lg:col-span-3" : "lg:col-span-2"}`}
                >
                  <span className={`mb-4 grid h-[52px] w-[52px] place-items-center rounded-2xl ${even ? "bg-tint-purple text-primary" : "bg-tint-sky text-sky-deep"}`}>
                    <s.icon className="h-6 w-6" strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <h3 className={`mb-2 font-serif font-semibold leading-tight ${i < 2 ? "text-3xl" : "text-2xl"}`}>{s.title}</h3>
                  <p className="mb-5 text-[0.95rem] leading-7 text-muted-foreground">{s.desc}</p>
                  <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-primary">
                    {t("startLesson")} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* The Tidings of Redemption */}
      <section id="welcome" className="border-y border-border bg-secondary py-14 text-center md:py-24">
        <div className="reveal-up mx-auto max-w-[1080px] px-5">
          <p className="eyebrow mb-4">{t("tidings")}</p>
          <p className="mx-auto max-w-[860px] font-serif text-xl font-medium leading-relaxed md:text-3xl md:leading-[1.55]">
            <span aria-hidden="true" className="mb-2 block text-[5.5rem] leading-[0.6] text-[hsl(var(--accent))]">“</span>
            {t("intro")}
          </p>
          <div className="mt-9 flex flex-col items-center gap-4">
            <span className="rounded-full border border-border bg-card px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-purple-deep">{t("joinBadge")}</span>
            <BrandButton asChild variant="cta">
              <Link to="/community/join">
                {t("joinCommunity")} <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
            </BrandButton>
          </div>
        </div>
      </section>

      {/* The Seven Noahide Laws */}
      <section className="py-14 md:py-24">
        <div className="mx-auto max-w-[1080px] px-5">
          <div className="reveal-up mx-auto mb-8 max-w-[720px] text-center md:mb-12">
            <p className="eyebrow mb-3">{t("noahideEyebrow")}</p>
            <h2 className="mb-4 font-serif text-3xl font-semibold md:text-5xl">{t("noahideH2")}</h2>
            <p className="leading-7 text-muted-foreground">{t("blueprintBody")}</p>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {noahideLaws.map((l, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setOpenLaw(i)}
                className="group flex flex-wrap items-start gap-x-4 rounded-3xl border border-border bg-card p-6 text-start shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-card-hover sm:flex-col sm:flex-nowrap"
              >
                <span className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-[14px] bg-brand font-serif text-xl font-bold text-white shadow-[0_10px_20px_-10px_hsl(var(--primary)/0.7)] sm:mb-4">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <h3 className="mb-2 line-clamp-2 font-serif text-xl font-semibold leading-tight">{l.title}</h3>
                  <p className="mb-4 text-sm leading-6 text-muted-foreground">{l.short}</p>
                </span>
                <span className="mt-auto inline-flex basis-full items-center gap-1 text-sm font-semibold text-primary">
                  {t("viewLawDetails")} <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                </span>
              </button>
            ))}
            <div className="relative flex flex-col justify-center overflow-hidden rounded-3xl bg-band p-6 text-white">
              <span aria-hidden="true" className="pointer-events-none absolute -end-[70px] -top-[70px] h-[200px] w-[200px] rounded-full bg-[radial-gradient(circle,hsl(var(--accent)/0.55),transparent_70%)]" />
              <h3 className="relative mb-2 font-serif text-2xl font-semibold">{t("lawsAllTitle")}</h3>
              <p className="relative mb-4 text-sm text-white/90">{t("lawsAllBody")}</p>
              <BrandButton asChild variant="cta" className="relative self-start">
                <Link to="/seven-laws">{t("noahideH2")} <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" /></Link>
              </BrandButton>
            </div>
          </div>
        </div>
      </section>

      <NoahideFaq />

      <Dialog open={openLaw !== null} onOpenChange={(o) => !o && setOpenLaw(null)}>
        <DialogContent className="max-w-2xl">
          {active && (
            <>
              <DialogHeader>
                <p className="font-serif text-4xl text-accent">{(openLaw ?? 0) + 1}</p>
                <DialogTitle className="font-serif text-3xl text-primary">{active.title}</DialogTitle>
                <DialogDescription className="pt-4 font-serif text-base leading-relaxed text-foreground">
                  {active.full}
                </DialogDescription>
              </DialogHeader>
              <div className="mt-6 flex justify-end">
                <Link
                  to={`/seven-laws/expanded#${noahideLawSlugs[openLaw!]}`}
                  onClick={() => setOpenLaw(null)}
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-accent hover:text-accent/80"
                >
                  {t("readFullLaw")}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Link>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Featured articles */}
      <section className="py-14 md:py-24">
        <div className="mx-auto max-w-[1080px] px-5">
          <div className="reveal-up mx-auto mb-8 max-w-[720px] text-center md:mb-12">
            <p className="eyebrow mb-3">{t("latest")}</p>
            <h2 className="font-serif text-3xl font-semibold md:text-5xl">{t("fromLibrary")}</h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleArticles.map((a, i) => (
              <Link key={a.id} to={a.href} className={`card-brand ${i % 2 ? "card-alt" : ""} group flex flex-col overflow-hidden`}>
                <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                  <img
                    src={a.image}
                    alt={a.title}
                    loading="lazy"
                    width={1024}
                    height={640}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {a.category && (
                    <span className="absolute start-3 top-3 rounded-full bg-card/95 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-purple-deep shadow-sm">
                      {a.category}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="mb-2 font-serif text-xl font-semibold leading-snug">{a.title}</h3>
                  <p className="mb-4 line-clamp-4 text-sm leading-6 text-muted-foreground">{a.excerpt}</p>
                  <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-primary">
                    {t("readArticle")} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            {hasMore && (
              <BrandButton variant="ghost" onClick={() => setLoadCount((c) => c + 1)}>
                {tc("showMore")}
              </BrandButton>
            )}
            <BrandButton asChild variant="primary">
              <Link to="/articles">{tc("viewAll")}</Link>
            </BrandButton>
          </div>
        </div>
      </section>

      {/* Igrot Kodesh */}
      <section className="relative isolate overflow-hidden bg-band py-14 text-center text-white md:py-24">
        <span aria-hidden="true" className="pointer-events-none absolute -end-28 -top-36 -z-10 h-[400px] w-[400px] rounded-full bg-[radial-gradient(circle,hsl(var(--accent)/0.45),transparent_70%)]" />
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-40 -start-28 -z-10 h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,hsl(var(--sky)/0.5),transparent_70%)]" />
        <div className="reveal-up mx-auto max-w-[1080px] px-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-accent">{t("igrotEyebrow")}</p>
          <h2 className="font-serif text-3xl font-semibold text-white md:text-5xl">{t("igrotH2")}</h2>
          <p className="mx-auto mb-8 mt-5 max-w-[680px] leading-7 text-white/90">{t("igrotBody")}</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <BrandButton asChild variant="cta">
              <a href="https://www.igrot.com/english/" target="_blank" rel="noopener noreferrer">{t("writeToRebbe")}</a>
            </BrandButton>
            <Link to="/igrot-kodesh" className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/50 bg-white/15 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/25">
              {t("exploreLetters")}
            </Link>
          </div>
        </div>
      </section>

    </Layout>
  );
};

export default Index;
