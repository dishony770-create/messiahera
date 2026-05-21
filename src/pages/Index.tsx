import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, Crown, Star, Scroll } from "lucide-react";
import { SevenSeventyIcon } from "@/components/SevenSeventyIcon";

import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
// Hero is served from /public as a pre-optimized WebP so it can be preloaded
// from index.html (stable URL, no hashed asset name). Keeps LCP fast.
const heroImg = "/hero-rebbe.webp";

import { useReveal } from "@/hooks/use-reveal";
import { YouTubeEmbed, getYouTubeId } from "@/components/YouTubeEmbed";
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

const noahideLaws = [
  {
    num: "1",
    title: "Belief in G-d",
    short: "Acknowledge the One Creator and the source of all life.",
    full: "Every person is commanded to believe in the one G-d who created Heaven and Earth. This includes recognizing G-d as the only true power and rejecting all forms of idolatry. Belief in G-d is the foundation of the entire Noahide Code and the starting point for a moral and meaningful life.",
  },
  {
    num: "2",
    title: "Do Not Blaspheme",
    short: "Honor the sanctity of G-d's Name in speech and thought.",
    full: "It is forbidden to curse or speak disrespectfully about G-d. This includes any expression that dishonors His Holy Name. Even in challenging times, one must speak of G-d with reverence. This law protects the sanctity of our relationship with the Creator and reminds us to honor Him in word and thought.",
  },
  {
    num: "3",
    title: "Do Not Murder",
    short: "Protect the sanctity and value of every human life.",
    full: "Taking the life of another is absolutely forbidden. Human life is sacred because every person is created in the Divine Image. This law not only prohibits murder but also teaches us to value life, pursue peace, and avoid causing harm to others in any form.",
  },
  {
    num: "4",
    title: "Do Not Steal",
    short: "Respect the rights and property of others with integrity.",
    full: "Noahides are commanded not to steal, cheat, or take anything without permission. This law applies to both individuals and societies. It forms the basis of trust and fairness in human interaction and ensures that everyone's rights and property are respected.",
  },
  {
    num: "5",
    title: "Forbidden Relationships",
    short: "Uphold the moral foundation of family and relationships.",
    full: "This law defines the boundaries of moral conduct. It strictly prohibits adultery, male-to-male relationships, and incestuous unions as defined by the Torah. By upholding these Divine standards, we protect the sanctity of the family unit and ensure a morally healthy and stable society.",
  },
  {
    num: "6",
    title: "Do Not Eat the Limb of a Living Animal",
    short: "Treat all living creatures with basic compassion.",
    full: "It is forbidden to eat meat taken from an animal while it is still alive. This law teaches fundamental compassion and respect for all creatures. While people are permitted to eat meat, they must never cause unnecessary cruelty to living beings.",
  },
  {
    num: "7",
    title: "Establish Courts of Justice",
    short: "Commit to a fair legal system based on Divine justice.",
    full: "Human society must create systems of justice. This includes setting up courts and appointing judges to apply these laws fairly and consistently. Through law and order, this command ensures peace, responsibility, and moral behavior across all communities and nations.",
  },
];

const startHere = [
  { icon: Crown, title: "Who is the Rebbe", desc: "The leader of our generation, the prophet of the Redemption.", to: "/the-rebbe" },
  { icon: Star, title: "Redemption & Messiah", desc: "The anointed king and the dawn of a perfected world — peace, wisdom, and Divine revelation.", to: "/moshiach" },
  { icon: Scroll, title: "The 7 Noahide Laws", desc: "The Divine moral foundation given to all of humanity.", to: "/seven-laws" },
  { icon: SevenSeventyIcon, title: "770", desc: "The Rebbe's house — the spiritual capital of world Jewry.", to: "/770" },
  { icon: BookOpen, title: "Read & Reflect", desc: "Essays, stories, and weekly inspiration.", to: "/articles" },
];

import { useAllArticles } from "@/hooks/use-all-articles";
import { useIsMobile } from "@/hooks/use-mobile";

const HOME_ARTICLES_MAX_LOADS = 5;

const Index = () => {
  const [openLaw, setOpenLaw] = useState<number | null>(null);
  const [blueprintExpanded, setBlueprintExpanded] = useState(false);
  const active = openLaw !== null ? noahideLaws[openLaw] : null;
  const { all: allArticles } = useAllArticles();
  const isMobile = useIsMobile();
  const { value: geulahVideo } = useSiteSetting<{ youtube_url: string; eyebrow: string; title: string }>("home_geulah_video");
  const hasGeulahVideo = !!geulahVideo?.youtube_url && !!getYouTubeId(geulahVideo.youtube_url);
  // Each load adds the same number that's initially shown — sized to the device.
  const step = isMobile ? 4 : 6;
  const [loadCount, setLoadCount] = useState(0);
  const visibleCount = step * (1 + loadCount);
  const visibleArticles = allArticles.slice(0, visibleCount);
  const hasMore = visibleCount < allArticles.length && loadCount < HOME_ARTICLES_MAX_LOADS;

  // Smooth scroll-reveal for the welcome → yechi → video → blueprint flow
  const welcomeReveal = useReveal<HTMLElement>();
  const yechiReveal = useReveal<HTMLElement>();
  const videoReveal = useReveal<HTMLElement>();
  const blueprintReveal = useReveal<HTMLElement>();

  // Start Here carousel
  const [startIdx, setStartIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);
  const total = startHere.length;
  const visible = [0, 1, 2].map((o) => ({ item: startHere[(startIdx + o) % total], key: (startIdx + o) % total }));
  const ghosts = [3, 4].map((o) => ({ item: startHere[(startIdx + o) % total], key: (startIdx + o) % total }));
  const advance = () => setStartIdx((i) => (i + 1) % total);
  const retreat = () => setStartIdx((i) => (i - 1 + total) % total);
  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  useEffect(() => {
    if (paused || !inView) return;
    const id = setInterval(() => setStartIdx((i) => (i + 1) % total), 4000);
    return () => clearInterval(id);
  }, [paused, inView, total]);

  return (
    <Layout>
      <Seo
        title="The King Is Ready. Is The World Ready?"
        description="A dignified guide to the Redemption, the Rebbe King Messiah, and the Seven Noahide Laws. Essays and inspiration for all humanity."
        canonicalPath="/"
        image={heroImg}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "MESSIAHERA",
          inLanguage: "en-US",
        }}
      />
      {/* Hero */}
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <img
            src={heroImg}
            alt="A dignified candlelit portrait evoking the Rebbe"
            className="no-round h-full w-full object-cover object-[center_28%] md:object-center"
            width={1920}
            height={1080}
            fetchPriority="high"
            decoding="async"
          />

        </div>



        <div className="container min-h-[68vh] flex-col pb-10 text-center text-primary-foreground md:min-h-screen md:justify-end md:pb-12 flex items-center justify-end">
          <h1 className="max-w-4xl animate-bloom-in font-serif text-4xl font-medium leading-[1.08] sm:text-5xl md:text-7xl lg:text-8xl [text-shadow:0_2px_12px_rgba(0,0,0,0.55)] text-yellow-400 px-0 py-0 mx-0 my-0 border-slate-50 border-none">
            The King Is Ready.<br />Is The World Ready?
          </h1>
          <div className="mx-auto mt-8 h-px w-32 animate-fade-in bg-gradient-to-r from-transparent via-[hsl(var(--gold-shine))] to-transparent" style={{ animationDelay: "0.6s" }} />
        </div>
      </section>

      <section ref={welcomeReveal.ref} className={`container py-20 md:py-28 ${revealCls(welcomeReveal.revealed)}`}>
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-accent">THE TIDINGS OF REDEMPTION</p>
          <div className="gold-divider mx-auto my-6 w-32" />
          <p className="mt-8 font-serif text-xl leading-relaxed text-foreground/80 md:text-2xl">
            Messiah (the "Anointed One") is the visionary leader who restores the Davidic Dynasty in our modern era. He is guiding humanity toward a new age—a world liberated from conflict, illness, and want. In this era, all nations will thrive in a climate of peace, unity, and divine purpose.
          </p>
        </div>
      </section>

      {/* Join Community CTA */}
      <section ref={yechiReveal.ref} className={`py-10 md:py-12 ${revealCls(yechiReveal.revealed)}`}>
        <div className="container">
          <div className="mx-auto flex max-w-4xl justify-center">
            <Button
              asChild
              className="h-11 rounded-full bg-primary px-6 text-sm uppercase tracking-[0.2em] text-primary-foreground hover:bg-primary/90 md:text-base"
            >
              <Link to="/community/join">
                Join the 7 Noahide Community
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Era of Redemption Prophecies Video */}
      {hasGeulahVideo && (
        <section className="bg-gradient-parchment py-16 md:py-24 animate-fade-in">
          <div className="container">
            <div className="mx-auto max-w-5xl text-center">
              <p className="text-xs uppercase tracking-[0.4em] text-accent">{geulahVideo?.eyebrow || "Visions of the Era of Redemption"}</p>
              <h2 className="mt-3 font-serif text-3xl md:text-4xl">
                {geulahVideo?.title || "Bible prophecies will come to life"}
              </h2>
              <div className="gold-divider mx-auto mt-6 w-24" />
            </div>

            <div className="mx-auto mt-10 max-w-5xl overflow-hidden rounded-sm shadow-elegant ring-1 ring-accent/30">
              <YouTubeEmbed url={geulahVideo!.youtube_url} title={geulahVideo?.title || "Era of Redemption"} />
            </div>
          </div>
        </section>
      )}

      {/* Divine Blueprint intro */}
      <section ref={blueprintReveal.ref} className={`container pb-4 pt-20 md:pb-8 md:pt-28 ${revealCls(blueprintReveal.revealed)}`}>
        <div className="mx-auto max-w-3xl text-center">
          
          <h2 className="mt-3 font-serif text-4xl leading-tight md:text-5xl">
            A Divine Blueprint for<br />Global Transformation
          </h2>
          <div className="gold-divider mx-auto my-6 w-24" />
          <p className={`font-serif text-lg leading-relaxed text-foreground/80 md:text-xl ${blueprintExpanded ? "" : "line-clamp-2"}`}>
            As the turbulent events of our time shake the world, we must recognize that every positive action has the power to bring immense blessing and change our world for the better. This is why G-d gave the Seven Noahide Laws — the absolute moral foundation for all mankind.
          </p>
          <button
            type="button"
            onClick={() => setBlueprintExpanded((v) => !v)}
            className="mt-4 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-primary transition-colors hover:text-accent"
          >
            {blueprintExpanded ? "Read less" : "Read more"} <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </section>

      {/* The Seven Noahide Laws */}
      <section className="bg-gradient-parchment py-20 md:py-28">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs uppercase tracking-[0.4em] text-accent">For All Humanity</p>
            <h2 className="mt-3 font-serif text-4xl md:text-5xl">The Seven Noahide Laws</h2>
            <div className="gold-divider mx-auto mt-6 w-24" />
          </div>

          <div className="mx-auto mt-10 max-w-6xl md:mt-12">
            <div className="grid gap-4 md:gap-6 grid-cols-1 md:grid-cols-4">
              {noahideLaws.slice(0, 4).map((l, i) => (
                <button key={l.num} onClick={() => setOpenLaw(i)} className="group text-left">
                  <Card className="flex h-full min-h-[340px] flex-col items-center border-border bg-card p-6 text-center shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-elegant">
                    <span className="font-serif text-5xl text-accent">{l.num}</span>
                    <h3 className="mt-4 font-serif text-xl text-primary">{l.title}</h3>
                    <p className="mt-3 font-sans text-sm leading-relaxed text-muted-foreground">{l.short}</p>
                    <span className="mt-auto pt-4 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-primary transition-colors group-hover:text-accent">
                      Read more <ArrowRight className="h-3 w-3" />
                    </span>
                  </Card>
                </button>
              ))}
            </div>
            <div className="mt-4 md:mt-6 grid gap-4 md:gap-6 grid-cols-1 md:grid-cols-3 md:mx-auto md:max-w-[75%]">
              {noahideLaws.slice(4).map((l, i) => (
                <button key={l.num} onClick={() => setOpenLaw(i + 4)} className="group text-left">
                  <Card className="flex h-full min-h-[340px] flex-col items-center border-border bg-card p-6 text-center shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-elegant">
                    <span className="font-serif text-5xl text-accent">{l.num}</span>
                    <h3 className="mt-4 font-serif text-xl text-primary">{l.title}</h3>
                    <p className="mt-3 font-sans text-sm leading-relaxed text-muted-foreground">{l.short}</p>
                    <span className="mt-auto pt-4 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-primary transition-colors group-hover:text-accent">
                      Read more <ArrowRight className="h-3 w-3" />
                    </span>
                  </Card>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Dialog open={openLaw !== null} onOpenChange={(o) => !o && setOpenLaw(null)}>
        <DialogContent className="max-w-2xl">
          {active && (
            <>
              <DialogHeader>
                <p className="font-serif text-4xl text-accent">{active.num}</p>
                <DialogTitle className="font-serif text-3xl text-primary">{active.title}</DialogTitle>
                <DialogDescription className="pt-4 font-serif text-base leading-relaxed text-foreground/80">
                  {active.full}
                </DialogDescription>
              </DialogHeader>
              <div className="mt-6 flex justify-end">
                <Link
                  to={`/seven-laws/expanded#${noahideLawSlugs[openLaw!]}`}
                  onClick={() => setOpenLaw(null)}
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-accent hover:text-accent/80"
                >
                  Read full
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <section className="bg-gradient-parchment py-20 md:py-28">
        <div className="container">
          <div className="text-center">
            <p className="text-xs uppercase tracking-[0.4em] text-accent">Start Here</p>
            <h2 className="mt-3 font-serif text-4xl md:text-5xl">Click to learn more</h2>
            <div className="gold-divider mx-auto mt-6 w-24" />
          </div>

          <div
            ref={carouselRef}
            className="relative mt-12"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {/* Ghost stack — reflections of upcoming cards peeking from behind */}
            <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/3 md:block" aria-hidden>
              {ghosts.map((g, i) => (
                <div
                  key={`ghost-${g.key}`}
                  className="absolute inset-0 -z-10 transition-all duration-500"
                  style={{
                    transform: `translateX(${(i + 1) * 18}px) translateY(${(i + 1) * 10}px) scale(${1 - (i + 1) * 0.04})`,
                    opacity: 0.35 - i * 0.18,
                    filter: `blur(${i * 0.5}px)`,
                  }}
                >
                  <Card className="h-full border-border bg-card p-8 shadow-soft" />
                </div>
              ))}
            </div>

            <div key={startIdx} className="grid gap-6 md:grid-cols-3">
              {visible.map(({ item: s, key }, i) => (
                <Card
                  key={key}
                  style={{ animationDelay: `${i * 120}ms`, animationFillMode: "both" }}
                  className="group relative z-10 animate-fade-in border-border bg-card p-8 shadow-soft transition-all duration-500 hover:shadow-elegant"
                >
                  <s.icon className="h-10 w-10 text-accent" strokeWidth={1.25} />
                  <h3 className="mt-6 font-serif text-2xl">{s.title}</h3>
                  <p className="mt-3 font-sans text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
                  <Link to={s.to} className="mt-6 inline-flex items-center gap-2 text-sm uppercase tracking-widest text-primary transition-colors group-hover:text-accent">
                    Read more <ArrowRight className="h-4 w-4" />
                  </Link>
                </Card>
              ))}
            </div>

            {/* Nav buttons */}
            <div className="mt-10 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={retreat}
                aria-label="Show previous card"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-accent/40 bg-card text-primary shadow-soft transition-all hover:scale-110 hover:border-accent hover:bg-accent hover:text-accent-foreground md:h-12 md:w-12"
              >
                <ChevronLeft className="h-4 w-4 md:h-5 md:w-5" />
              </button>
              <button
                type="button"
                onClick={advance}
                aria-label="Show next card"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-accent/40 bg-card text-primary shadow-soft transition-all hover:scale-110 hover:border-accent hover:bg-accent hover:text-accent-foreground md:h-12 md:w-12"
              >
                <ChevronRight className="h-4 w-4 md:h-5 md:w-5" />
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* Featured articles */}
      <section className="container py-20 md:py-28">
        <div className="flex flex-col items-center text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-accent">Latest</p>
          <h2 className="mt-3 font-serif text-4xl md:text-5xl">From the Library</h2>
          <div className="gold-divider mt-6 w-24" />
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {visibleArticles.map((a) => (
            <Link key={a.id} to={a.href} className="group block">
              <article>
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
                  Read <ArrowRight className="h-4 w-4" />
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
              Show more
            </Button>
          )}
          <Button asChild variant="outline" size="lg" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground">
            <Link to="/articles">View All Articles</Link>
          </Button>
        </div>
      </section>


      {/* Igrot Kodesh */}
      <section className="container py-20 md:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-accent">Letter from the Rebbe</p>
          <h2 className="mt-3 font-serif text-4xl md:text-5xl">Write to the Rebbe — Igrot Kodesh</h2>
          <div className="gold-divider mx-auto mt-6 w-24" />
          <p className="mt-6 font-serif text-lg italic leading-relaxed text-foreground/80">
            For decades, the Rebbe answered hundreds of thousands of letters. Today, this living
            connection continues through the holy volumes of <em>Igrot Kodesh</em> — write your
            letter, place it within the pages, and receive the Rebbe's guidance and blessing.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Button asChild size="lg" variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground">
              <Link to="/igrot-kodesh">Learn More</Link>
            </Button>
            <Button asChild size="lg" className="btn-royal border-0 text-burgundy-foreground hover:text-burgundy-foreground">
              <a href="https://www.igrot.com/english/" target="_blank" rel="noopener noreferrer">
                Write to the Rebbe
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* Donation strip */}
      <section className="bg-primary py-20 text-primary-foreground">
        <div className="container text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-accent">Support the Mission</p>
          <h2 className="mt-3 font-serif text-4xl md:text-5xl">Light a Candle in the Darkness</h2>
          <p className="mx-auto mt-6 max-w-2xl font-serif text-lg italic text-primary-foreground/85">
            Your generosity fuels the global effort to share the message of Messiah and the Seven Noahide Laws. Every contribution is a brick in the building of a perfected world. Together, we can tip the balance and usher in the era of eternal peace.
          </p>
          <Button asChild size="lg" className="mt-10 bg-accent text-accent-foreground hover:bg-accent/90">
            <Link to="/donate">Make a Donation</Link>
          </Button>
        </div>
      </section>
    </Layout>
  );
};

export default Index;
