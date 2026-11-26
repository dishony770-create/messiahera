import { useEffect, useRef, useState } from "react";
import { LawLineIcon } from "@/components/home/LawLineIcon";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, Crown, Star, Scroll, MessageCircle } from "lucide-react";
import { SevenSeventyIcon } from "@/components/SevenSeventyIcon";
import { NoahideFaq, getNoahideFaq } from "@/components/home/NoahideFaq";
import { QuestionBox } from "@/components/qa/QuestionBox";

import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
// Hero is served from /public as a pre-optimized WebP so it can be preloaded
// from index.html (stable URL, no hashed asset name). Keeps LCP fast.
const heroImg = "/hero-rebbe.webp";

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
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: getNoahideFaq(i18n.language).items.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
        ]}
      />
      {/* Hero — image only, no text overlay */}
      <section className="relative isolate overflow-hidden">
        <div className="relative h-[60vh] min-h-[420px] w-full md:h-[78vh]">
          <img
            src={heroImg}
            alt={t("heroAlt")}
            className="no-round h-full w-full object-cover object-[center_22%] md:object-[center_25%]"
            width={1920}
            height={1080}
            fetchPriority="high"
            decoding="async"
          />
          {/* Soft fade into the white section below for an elegant transition */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-background" />
        </div>
      </section>

      {/* Hero text + CTAs — now below the image, on the white surface */}
      <section className="container pt-12 pb-6 text-center md:pt-16 md:pb-8">
        <h1 className="mx-auto max-w-4xl animate-bloom-in font-serif text-4xl font-bold leading-[1.08] text-accent sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl">
          {t("heroH1Line1")}<br />{t("heroH1Line2")}
        </h1>
        <p
          className="mx-auto mt-6 max-w-2xl animate-fade-in font-serif text-lg leading-relaxed text-foreground md:mt-8 md:text-xl lg:text-2xl"
          style={{ animationDelay: "0.4s", animationFillMode: "both" }}
        >
          {t("heroSubtitle")}
        </p>
        <div
          className="mt-8 flex animate-fade-in flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4 md:mt-10"
          style={{ animationDelay: "0.7s", animationFillMode: "both" }}
        >
          <Button
            asChild
            size="lg"
            className="btn-royal h-12 min-w-[200px] border-0 px-7 text-sm uppercase tracking-[0.2em] hover:text-burgundy-foreground md:text-base"
          >
            <a href="#start-here">
              {t("heroCtaStart")}
              <ArrowRight className="ml-2 h-4 w-4 rtl:rotate-180" />
            </a>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-12 min-w-[200px] border-2 border-accent bg-transparent px-7 text-sm uppercase tracking-[0.2em] text-accent hover:bg-accent hover:text-accent-foreground md:text-base"
          >
            <Link to="/seven-laws">{t("heroCtaLaws")}</Link>
          </Button>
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

      <section id="welcome" ref={welcomeReveal.ref} className={`container pt-10 pb-10 md:pt-14 md:pb-12 ${revealCls(welcomeReveal.revealed)}`}>
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-accent">{t("tidings")}</p>
          <div className="gold-divider mx-auto my-6 w-32" />
          <p className="mt-8 font-serif text-xl leading-relaxed text-foreground/90 md:text-2xl">
            {t("intro")}
          </p>
        </div>
      </section>

      {/* Join Community CTA */}
      <section ref={yechiReveal.ref} className={`pb-6 md:pb-8 ${revealCls(yechiReveal.revealed)}`}>
        <div className="container flex flex-col items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-[hsl(var(--gold-rich)/0.35)] bg-secondary/40 px-3 py-1 text-[10px] uppercase tracking-[0.3em] text-accent md:text-xs">
            <span className="h-1 w-1 rotate-45 bg-accent" />
            {t("joinBadge")}
            <span className="h-1 w-1 rotate-45 bg-accent" />
          </span>
          <Link
            to="/community/join"
            className="group relative inline-flex h-12 items-center gap-3 rounded-full border border-[hsl(var(--gold-rich)/0.5)] bg-primary/90 px-7 font-serif text-base tracking-wide text-primary-foreground shadow-soft backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[hsl(var(--gold-rich)/0.9)] hover:shadow-glow-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent md:h-14 md:px-9 md:text-lg"
          >
            <span className="pointer-events-none absolute inset-[3px] rounded-full border border-[hsl(var(--gold-rich)/0.2)]" />
            {t("joinCommunity")}
            <ArrowRight className="h-4 w-4 text-accent transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
          </Link>
        </div>
      </section>








      {/* The Seven Noahide Laws */}
      <section className="bg-gradient-parchment pt-10 pb-20 md:pt-14 md:pb-28">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs uppercase tracking-[0.4em] text-accent">{t("noahideEyebrow")}</p>
            <h2 className="mt-3 font-serif text-4xl md:text-5xl">{t("noahideH2")}</h2>
            <div className="gold-divider mx-auto mt-6 w-24" />
            <p className="mt-6 font-serif text-lg leading-relaxed text-foreground md:text-xl">
              {t("blueprintBody")}
            </p>
          </div>


          <div className="mx-auto mt-10 max-w-6xl md:mt-12">
            {[noahideLaws.slice(0, 4), noahideLaws.slice(4)].map((row, r) => (
            <div key={r} className={r === 0 ? "grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-6" : "mt-3 grid grid-cols-2 gap-3 md:mx-auto md:mt-6 md:max-w-[75%] md:grid-cols-3 md:gap-6"}>
              {row.map((l, j) => {
                const i = r * 4 + j;
                return (
                <button key={i} onClick={() => setOpenLaw(i)} className={`group text-start ${i === 6 ? "col-span-2 md:col-span-1" : ""}`}>
                  <Card className="relative flex h-full flex-col items-center rounded-md border border-[hsl(var(--gold-rich)/0.45)] bg-card p-4 text-center shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-[hsl(var(--gold-rich)/0.8)] hover:shadow-elegant md:p-6">
                    <span className="absolute start-2 top-2 flex h-7 w-7 items-center justify-center rounded-sm border border-[hsl(var(--gold-rich)/0.5)] font-serif text-sm font-bold text-accent">{i + 1}</span>
                    <div className="mt-2 flex h-16 w-16 items-center justify-center rounded-sm border border-[hsl(var(--gold-rich)/0.35)] bg-secondary/40 text-accent transition-transform duration-300 group-hover:scale-105 md:h-20 md:w-20">
                      <LawLineIcon index={i} className="h-11 w-11 md:h-14 md:w-14" />
                    </div>
                    <h3 className="mt-3 font-serif text-base leading-tight text-primary md:text-xl">{l.title}</h3>
                    <p className="mt-2 line-clamp-3 font-sans text-xs leading-relaxed text-muted-foreground md:text-sm">{l.short}</p>
                    <span className="mt-auto inline-flex items-center gap-1 pt-3 text-[10px] uppercase tracking-widest text-primary transition-colors group-hover:text-accent md:text-xs">
                      {t("viewLawDetails")} <ArrowRight className="h-3 w-3 rtl:rotate-180" />
                    </span>
                  </Card>
                </button>
                );
              })}
            </div>
            ))}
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

      <section id="start-here" className="border-t border-[hsl(var(--gold-rich)/0.2)] py-20 md:py-28 scroll-mt-20">

        <div className="container">
          <div className="text-center">
            <p className="text-xs uppercase tracking-[0.4em] text-accent">{t("startHereEyebrow")}</p>
            <h2 className="mt-3 font-serif text-4xl md:text-5xl">{t("startHereH2")}</h2>
            <div className="gold-divider mx-auto mt-6 w-24" />
          </div>


          <div className="relative mt-12 overflow-hidden" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(${isRtl ? "" : "-"}${startIdx * (100 / perView)}%)` }}
            >
              {startHere.map((s, i) => (
                <div
                  key={i}
                  className="shrink-0 px-3"
                  style={{ width: `${100 / perView}%` }}
                >
                  <Link to={s.to} className="block h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-background rounded-2xl">
                    <Card className="group relative z-10 h-full overflow-hidden rounded-2xl border-2 border-[hsl(var(--gold-rich)/0.35)] bg-card p-8 shadow-soft transition-all duration-500 hover:-translate-y-1 hover:border-[hsl(var(--gold-rich)/0.7)] hover:shadow-elegant cursor-pointer">
                      <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-[hsl(var(--gold-shine))] to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" aria-hidden />
                      <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[hsl(var(--gold-shine)/0.12)] ring-1 ring-[hsl(var(--gold-rich)/0.3)] transition-all duration-500 group-hover:bg-[hsl(var(--gold-shine)/0.2)] group-hover:ring-[hsl(var(--gold-rich)/0.6)]">
                        <s.icon className="h-8 w-8 text-accent" strokeWidth={1.25} />
                      </div>
                      <h3 className="mt-6 font-serif text-2xl text-primary">{s.title}</h3>
                      <p className="mt-3 font-sans text-base leading-relaxed text-foreground/75">{s.desc}</p>
                      <span className="mt-6 inline-flex items-center gap-2 text-sm uppercase tracking-widest text-primary transition-colors group-hover:text-accent">
                        {t("startLesson")} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                      </span>
                    </Card>
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* Nav buttons */}
          <div className="mt-10 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={retreat}
              disabled={startIdx === 0}
              aria-label={t("prevCard")}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-accent/40 bg-card text-primary shadow-soft transition-all hover:scale-110 hover:border-accent hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100 disabled:hover:bg-card disabled:hover:text-primary md:h-12 md:w-12"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={advance}
              disabled={startIdx >= maxIdx}
              aria-label={t("nextCard")}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-accent/40 bg-card text-primary shadow-soft transition-all hover:scale-110 hover:border-accent hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100 disabled:hover:bg-card disabled:hover:text-primary md:h-12 md:w-12"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

        </div>
      </section>

      {/* Featured articles */}
      <section className="bg-gradient-parchment py-20 md:py-28">
        <div className="container">
        <div className="flex flex-col items-center text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-accent">{t("latest")}</p>
          <h2 className="mt-3 font-serif text-4xl md:text-5xl">{t("fromLibrary")}</h2>
          <div className="gold-divider mt-6 w-24" />
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {visibleArticles.map((a) => (
            <Link key={a.id} to={a.href} className="group block">
              <article className="flex h-full flex-col rounded-2xl border border-[hsl(var(--gold-rich)/0.5)] bg-card p-4 shadow-soft transition-all duration-300 group-hover:border-[hsl(var(--gold-rich)/0.8)] group-hover:shadow-elegant">
                <div className="aspect-[4/3] overflow-hidden rounded-xl bg-muted shadow-md ring-1 ring-black/5 transition-shadow duration-300 group-hover:shadow-lg">
                  <img
                    src={a.image}
                    alt={a.title}
                    loading="lazy"
                    width={1024}
                    height={768}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <p className="mt-4 text-xs uppercase tracking-widest text-accent">{a.category}</p>
                <h3 className="mt-2 font-serif text-2xl leading-snug transition-colors group-hover:text-burgundy">{a.title}</h3>
                <p className="mt-2 font-sans text-sm text-muted-foreground">{a.excerpt}</p>
                <span className="mt-4 inline-flex items-center gap-2 text-sm uppercase tracking-widest text-primary group-hover:text-accent">
                  {t("readArticle")} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </span>
              </article>
            </Link>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-center gap-4">
          {hasMore && (
            <Button
              variant="outline"
              size="lg"
              onClick={() => setLoadCount((c) => c + 1)}
              className="border-accent text-primary hover:bg-accent hover:text-accent-foreground"
            >
              {tc("showMore")}
            </Button>
          )}
          <Button asChild variant="outline" size="lg" className="border-primary bg-card text-primary hover:bg-primary hover:text-primary-foreground">
            <Link to="/articles">{tc("viewAll")}</Link>
          </Button>
        </div>
        </div>
      </section>


      {/* Igrot Kodesh */}
      <section className="border-t border-[hsl(var(--gold-rich)/0.2)] py-20 md:py-28">
        <div className="container">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-accent">{t("igrotEyebrow")}</p>
          <h2 className="mt-3 font-serif text-4xl md:text-5xl">{t("igrotH2")}</h2>
          <div className="gold-divider mx-auto mt-6 w-24" />
          <p className="mt-6 font-serif text-lg italic leading-relaxed text-foreground/80">
            {t("igrotBody")}
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Button asChild size="lg" variant="outline" className="border-primary bg-card text-primary hover:bg-primary hover:text-primary-foreground">
              <Link to="/igrot-kodesh">{t("exploreLetters")}</Link>
            </Button>
            <Button asChild size="lg" className="btn-royal border-0 text-burgundy-foreground hover:text-burgundy-foreground">
              <a href="https://www.igrot.com/english/" target="_blank" rel="noopener noreferrer">
                {t("writeToRebbe")}
              </a>
            </Button>
          </div>
        </div>
        </div>
      </section>

    </Layout>
  );
};

export default Index;
