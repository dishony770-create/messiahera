import { useEffect } from "react";
import { Link } from "react-router-dom";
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

const LAWS = [
  { t: "Believe in One God", d: "Reject idolatry. Recognize the one Creator." },
  { t: "Honor God", d: "Do not blaspheme the Divine Name." },
  { t: "Respect Life", d: "Do not murder; safeguard every human life." },
  { t: "Respect Family", d: "Do not commit sexual immorality." },
  { t: "Respect Property", d: "Do not steal or deceive others." },
  { t: "Respect Creatures", d: "Do not eat flesh taken from a living animal." },
  { t: "Establish Justice", d: "Build courts of fair and righteous law." },
];

const FAQS = [
  {
    q: "Who are the Seven Laws for?",
    a: "Given by God to Noah after the flood, the Seven Universal Laws were given to all humanity — every person, every nation, every faith background.",
  },
  {
    q: "Do I have to convert to Judaism?",
    a: "No. A Bnei Noach is a non-Jew who lives by these seven universal commandments. You keep your identity and earn a share in the world to come.",
  },
  {
    q: "What happens after I join?",
    a: "You'll receive an official membership certificate by email, join a global community of seekers, and gain access to ongoing learning resources.",
  },
  {
    q: "Is there any cost?",
    a: "Joining is completely free. Donations support the global mission but are never required.",
  },
];

const track = (event: string, params: Record<string, unknown> = {}) => {
  if (typeof window !== "undefined" && typeof (window as any).gtag === "function") {
    (window as any).gtag("event", event, params);
  }
};

const CampaignLanding = () => {
  useEffect(() => {
    track("campaign_landing_view", { page: "/join" });
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Seo
        title="Discover Your Place in God's Plan"
        description="Join the global Bnei Noach community. Live the Seven Universal Laws given to all humanity. Free membership, official certificate by email."
        canonicalPath="/join"
        image="/og-join.jpg"
        type="website"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: FAQS.map((f) => ({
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
              For All Humanity
            </span>
          </div>
          <h1 className="font-serif text-4xl font-semibold leading-tight tracking-tight text-white md:text-6xl">
            Discover Your Place in
            <br />
            <span className="text-accent">God's Plan for Humanity</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/85 md:text-lg">
            Join a worldwide community living by the Seven Universal Laws given by God to every
            person on earth. Receive your official certificate of membership — free, forever.
          </p>
          <div className="mt-10 flex flex-col items-center gap-4">
            <Button
              asChild
              size="lg"
              className="btn-royal h-14 px-10 text-base uppercase tracking-widest"
              onClick={() => track("cta_click", { location: "hero" })}
            >
              <Link to="/community/join">
                Join the Community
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
            The Foundation
          </p>
          <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-primary md:text-4xl">
            The Seven Universal Laws
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            A moral blueprint older than nations. Simple. Eternal. Given by God to Noah for the
            benefit of all mankind.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {LAWS.map((law, i) => (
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
              The Era of Redemption
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-primary md:text-4xl">
              Why This Moment Matters
            </h2>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                icon: Globe,
                t: "A Global Awakening",
                d: "People from every continent are recognizing the universal truth — humanity is one family under one Creator.",
              },
              {
                icon: ShieldCheck,
                t: "A Moral Foundation",
                d: "In a world of confusion, the Seven Laws offer a clear ethical anchor that predates and transcends every culture.",
              },
              {
                icon: ScrollText,
                t: "Your Place in History",
                d: "The Rebbe King Messiah called on every righteous gentile to step forward. Your commitment matters.",
              },
            ].map(({ icon: Icon, t, d }) => (
              <div key={t} className="text-center">
                <Icon className="mx-auto mb-4 h-10 w-10 text-accent" />
                <h3 className="font-serif text-xl font-semibold text-primary">{t}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* QUOTE */}
      <section className="container mx-auto max-w-3xl px-4 py-20 text-center md:py-28">
        <blockquote className="font-serif text-2xl italic leading-relaxed text-primary md:text-3xl">
          "The mitzvah of our generation is to bring the world to recognize the
          sovereignty of the one Creator — through the Seven Universal Laws given to all
          humanity."
        </blockquote>
        <cite className="mt-6 block font-sans text-xs uppercase tracking-[0.22em] text-accent not-italic">
          — The Lubavitcher Rebbe, King Messiah
        </cite>
      </section>

      {/* FAQ */}
      <section className="bg-secondary/50 py-20 md:py-28">
        <div className="container mx-auto max-w-3xl px-4">
          <h2 className="mb-10 text-center font-serif text-3xl font-semibold tracking-tight text-primary md:text-4xl">
            Common Questions
          </h2>
          <Accordion type="single" collapsible className="w-full">
            {FAQS.map((f, i) => (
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
            Take Your Place. <span className="text-accent">Be Counted.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-white/80 md:text-lg">
            Sign the declaration, receive your certificate, and join thousands worldwide
            building a foundation for the era of redemption.
          </p>
          <Button
            asChild
            size="lg"
            className="btn-royal mt-10 h-14 px-10 text-base uppercase tracking-widest"
            onClick={() => track("cta_click", { location: "footer" })}
          >
            <Link to="/community/join">
              Join Now — It's Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <p className="mt-6 text-xs uppercase tracking-widest text-white/50">
            No cost · Official certificate · Worldwide community
          </p>
        </div>
      </section>

      {/* MINIMAL FOOTER */}
      <footer className="border-t border-border bg-background py-8 text-center">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} MESSIAHERA ·{" "}
          <Link to="/" className="hover:text-accent">
            Main site
          </Link>{" "}
          ·{" "}
          <Link to="/about" className="hover:text-accent">
            About
          </Link>{" "}
          ·{" "}
          <Link to="/contact" className="hover:text-accent">
            Contact
          </Link>
        </p>
      </footer>
    </div>
  );
};

export default CampaignLanding;
