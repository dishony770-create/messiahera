import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Crown, Scroll } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import heroImg from "@/assets/hero-rebbe.jpg";

const noahideLaws = [
  {
    num: "I",
    title: "Belief in One G-d",
    short: "Reject idolatry and recognize the One Creator of heaven and earth.",
    full: "The foundation of all the Noahide Laws is the recognition of one infinite Creator who brought the universe into being and continues to sustain it. This commandment forbids the worship of any created entity — sun, moon, stars, forces of nature, or man-made images — and calls upon every human being to direct their devotion exclusively to the One G-d. It is an invitation to a personal relationship with the Source of all existence.",
  },
  {
    num: "II",
    title: "Prohibition of Blasphemy",
    short: "Honor the Name of G-d in speech and in thought.",
    full: "Speech is the bridge between the soul and the world. To curse or speak disrespectfully of the Creator severs that bridge and corrupts the inner world of the speaker. This law calls us to cultivate reverence — to speak of G-d with awe, gratitude and care, and to use the gift of language to elevate rather than to diminish.",
  },
  {
    num: "III",
    title: "Prohibition of Murder",
    short: "Every human life is sacred — created in the image of G-d.",
    full: "Because every human being bears the divine image, taking an innocent life is an assault on the Creator Himself. This commandment includes not only murder but also embarrassing another publicly, standing idly by another's danger, and harming oneself. It calls us to protect, heal and honor life in all its forms.",
  },
  {
    num: "IV",
    title: "Prohibition of Theft",
    short: "Respect what belongs to others — in property, time and trust.",
    full: "Theft includes outright stealing, kidnapping, withholding wages, deceptive business practices, and even taking something of minimal value without permission. The Torah teaches that honest dealings are the foundation of a stable society and a refined character. To respect another's property is to respect their dignity.",
  },
  {
    num: "V",
    title: "Prohibition of Forbidden Relations",
    short: "Sanctify intimacy through the framework of family.",
    full: "Family is the cornerstone of civilization. This law forbids adultery, incest, and other forbidden unions, and calls humanity to channel the power of intimacy within the sacred bond of marriage between a man and a woman. A holy home becomes a dwelling place for the Divine Presence.",
  },
  {
    num: "VI",
    title: "The Limb of a Living Creature",
    short: "Show mercy to animals — do not consume flesh from a living animal.",
    full: "Though humanity is permitted to use animals for food and labor, cruelty is forbidden. This commandment specifically prohibits eating a limb torn from a living animal, and more broadly teaches sensitivity to all creatures. Compassion toward animals refines the human heart and trains it in mercy.",
  },
  {
    num: "VII",
    title: "Establish Courts of Justice",
    short: "Build a just society where the other six laws are upheld.",
    full: "Every society is obligated to establish honest courts and a working system of law that upholds the previous six commandments. Justice is not optional — it is the framework that allows a civilization to reflect divine order. A world of true justice is the foundation upon which the Redemption is built.",
  },
];

const startHere = [
  { icon: Scroll, title: "The Seven Laws", desc: "The eternal moral code given to all humanity at Sinai.", to: "/seven-laws" },
  { icon: Crown, title: "Who is the Rebbe", desc: "The leader of our generation, the prophet of the Redemption.", to: "/the-rebbe" },
  { icon: BookOpen, title: "Read & Reflect", desc: "Essays, stories, and weekly inspiration.", to: "/articles" },
];

const featured = [
  { cat: "Geulah & Moshiach", title: "[PLACEHOLDER: Featured article title]", excerpt: "[PLACEHOLDER: A short, evocative summary of the article…]" },
  { cat: "The Rebbe", title: "[PLACEHOLDER: Featured article title]", excerpt: "[PLACEHOLDER: A short, evocative summary of the article…]" },
  { cat: "7 Noahide Laws", title: "[PLACEHOLDER: Featured article title]", excerpt: "[PLACEHOLDER: A short, evocative summary of the article…]" },
];

const Index = () => {
  const [openLaw, setOpenLaw] = useState<number | null>(null);
  const active = openLaw !== null ? noahideLaws[openLaw] : null;
  return (
    <Layout>
      {/* Hero */}
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <img
            src={heroImg}
            alt="A dignified candlelit portrait evoking the Rebbe"
            className="h-full w-full object-cover"
            width={1920}
            height={1080}
          />
          
        </div>

        <div className="container flex min-h-[100vh] flex-col items-center justify-end pb-8 text-center text-primary-foreground md:pb-12">
          <h1 className="max-w-4xl font-serif text-5xl font-medium leading-[1.05] md:text-7xl lg:text-8xl [text-shadow:0_2px_12px_rgba(0,0,0,0.55)]">
            The Redemption<br />Has Begun
          </h1>
          <p className="mt-6 max-w-2xl font-serif text-lg italic text-primary-foreground/90 md:text-xl [text-shadow:0_2px_10px_rgba(0,0,0,0.55)]">
            We stand at the threshold of a new era. Under the leadership of the Lubavitcher Rebbe, King Messiah, humanity is awakening to a world of eternal peace, divine wisdom, and universal harmony.
          </p>
        </div>
      </section>

      {/* The Announcement */}
      <section className="container py-20 md:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-accent">THE TIDINGS OF REDEMPTION</p>
          <div className="gold-divider mx-auto my-6 w-32" />
          <h2 className="font-serif text-4xl leading-tight md:text-5xl">
            Moshiach: The Dawn of a Perfected<br />World
          </h2>
          <p className="mt-8 font-serif text-xl leading-relaxed text-foreground/80 md:text-2xl">
            Moshiach (the "Anointed One") is the visionary leader who restores the Davidic Dynasty in our modern era. He is guiding humanity toward a new age—a world liberated from conflict, illness, and want. In this era, all nations will thrive in a climate of peace, unity, and divine purpose.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
              <Link to="/seven-laws">Explore the 7 Laws <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground">
              <Link to="/the-rebbe">Discover the Vision</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* The Seven Noahide Laws */}
      <section className="bg-gradient-parchment py-20 md:py-28">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs uppercase tracking-[0.4em] text-accent">For All Humanity</p>
            <h2 className="mt-3 font-serif text-4xl md:text-5xl">The Seven Noahide Laws</h2>
            <div className="gold-divider mx-auto mt-6 w-24" />
            <p className="mt-6 font-serif text-lg italic text-foreground/75">
              Click any commandment to read more.
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-2">
            {noahideLaws.map((l, i) => (
              <button key={l.num} onClick={() => setOpenLaw(i)} className="group text-left">
                <Card className="border-border bg-card p-8 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-elegant">
                  <div className="flex items-start gap-5">
                    <span className="font-serif text-5xl text-accent">{l.num}</span>
                    <div className="flex-1">
                      <h3 className="font-serif text-2xl text-primary">{l.title}</h3>
                      <p className="mt-3 font-sans text-sm leading-relaxed text-muted-foreground">{l.short}</p>
                      <span className="mt-4 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-primary transition-colors group-hover:text-accent">
                        Read more <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                </Card>
              </button>
            ))}
          </div>
        </div>
      </section>

      <Dialog open={openLaw !== null} onOpenChange={(o) => !o && setOpenLaw(null)}>
        <DialogContent className="max-w-2xl">
          {active && (
            <DialogHeader>
              <p className="font-serif text-4xl text-accent">{active.num}</p>
              <DialogTitle className="font-serif text-3xl text-primary">{active.title}</DialogTitle>
              <DialogDescription className="pt-4 font-serif text-base leading-relaxed text-foreground/80">
                {active.full}
              </DialogDescription>
            </DialogHeader>
          )}
        </DialogContent>
      </Dialog>

      <section className="bg-gradient-parchment py-20 md:py-28">
        <div className="container">
          <div className="text-center">
            <p className="text-xs uppercase tracking-[0.4em] text-accent">Start Here</p>
            <h2 className="mt-3 font-serif text-4xl md:text-5xl">A Path of Light</h2>
            <div className="gold-divider mx-auto mt-6 w-24" />
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {startHere.map((s) => (
              <Card key={s.to} className="group border-border bg-card p-8 shadow-soft transition-all hover:shadow-elegant">
                <s.icon className="h-10 w-10 text-accent" strokeWidth={1.25} />
                <h3 className="mt-6 font-serif text-2xl">{s.title}</h3>
                <p className="mt-3 font-sans text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
                <Link to={s.to} className="mt-6 inline-flex items-center gap-2 text-sm uppercase tracking-widest text-primary transition-colors group-hover:text-accent">
                  Begin <ArrowRight className="h-4 w-4" />
                </Link>
              </Card>
            ))}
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
          {featured.map((a, i) => (
            <article key={i} className="group">
              <div className="aspect-[4/3] overflow-hidden bg-muted">
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10 font-serif text-sm italic text-muted-foreground">
                  [PLACEHOLDER IMAGE]
                </div>
              </div>
              <p className="mt-4 text-xs uppercase tracking-widest text-accent">{a.cat}</p>
              <h3 className="mt-2 font-serif text-2xl leading-snug">{a.title}</h3>
              <p className="mt-2 font-sans text-sm text-muted-foreground">{a.excerpt}</p>
              <Link to="/articles" className="mt-4 inline-flex items-center gap-2 text-sm uppercase tracking-widest text-primary group-hover:text-accent">
                Read <ArrowRight className="h-4 w-4" />
              </Link>
            </article>
          ))}
        </div>

        <div className="mt-14 text-center">
          <Button asChild variant="outline" size="lg" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground">
            <Link to="/articles">View All Articles</Link>
          </Button>
        </div>
      </section>

      {/* Donation strip */}
      <section className="bg-primary py-20 text-primary-foreground">
        <div className="container text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-accent">Support the Mission</p>
          <h2 className="mt-3 font-serif text-4xl md:text-5xl">Light a Candle in the Darkness</h2>
          <p className="mx-auto mt-6 max-w-2xl font-serif text-lg italic text-primary-foreground/85">
            [PLACEHOLDER: A short, moving paragraph inviting visitors to support the spreading of the message of Geulah and the Seven Noahide Laws.]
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
