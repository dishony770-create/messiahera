import { ExternalLink, Mail, BookOpen, PenLine, Sparkles, UserCheck } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";

const EXTERNAL_URL = "https://www.igrot.com/english/";

const steps = [
  {
    icon: Sparkles,
    title: "Prepare Yourself",
    desc: "Take a moment of quiet reflection. Give a coin to charity (tzedakah) and set your heart toward The Rebbe King Moshiach.",
  },
  {
    icon: PenLine,
    title: "Write Your Letter",
    desc: "Address The Rebbe King Moshiach directly. Share what's on your heart — a question, a struggle, a request for blessing.",
  },
  {
    icon: BookOpen,
    title: "Open the Igrot",
    desc: "Place your letter inside one of the volumes of Igrot Kodesh and open at random — trusting in Divine Providence.",
  },
  {
    icon: Mail,
    title: "Read the Reply",
    desc: "Read the page where your letter was placed. Within The Rebbe King Moshiach's words to another, you will find your answer.",
  },
];

const IgrotKodesh = () => {
  return (
    <Layout>
      <Seo
        title="Igrot Kodesh — Write to The Rebbe King Moshiach | Era of Redemption"
        description="Discover Igrot Kodesh, the holy letters of The Rebbe King Moshiach. Learn how to write and receive an answer through this living spiritual practice."
        canonicalPath="/igrot-kodesh"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Igrot Kodesh — Write to The Rebbe King Moshiach",
          inLanguage: "en-US",
        }}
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
            <h1 className="mt-6 font-serif text-5xl md:text-6xl">Igrot Kodesh</h1>
            <p className="mt-3 font-sans text-xs uppercase tracking-[0.4em] text-accent">
              Letter from The Rebbe King Moshiach
            </p>
            <div className="gold-divider-ornate mx-auto mt-6 w-48" />
            <p className="mt-8 font-serif text-lg italic leading-relaxed text-foreground/85 md:text-xl">
              Throughout his leadership, The Lubavitcher Rebbe King Moshiach answered hundreds of
              thousands of letters — guiding souls across the world with clarity, love, and Divine
              wisdom. These letters were collected into the volumes known as <em>Igrot Kodesh</em>.
            </p>
            <p className="mt-6 font-sans text-base leading-relaxed text-foreground/80">
              Today, this living connection continues. By writing to The Rebbe King Moshiach and
              opening these holy volumes, countless people around the world receive guidance,
              blessing, and answers to their deepest questions — a tangible expression of The
              Rebbe King Moshiach's eternal presence and care for every Jew and every human being.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-gradient-parchment py-20 md:py-28">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center" data-reveal>
            <p className="text-xs uppercase tracking-[0.4em] text-accent">How It Works</p>
            <h2 className="mt-3 font-serif text-4xl md:text-5xl">Writing to The Rebbe King Moshiach</h2>
            <div className="gold-divider mx-auto mt-6 w-24" />
          </div>

          <div className="mx-auto mt-14 grid max-w-5xl gap-8 md:grid-cols-2">
            {steps.map((s, i) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.title}
                  data-reveal
                  className="relative rounded-sm border border-border bg-card/95 p-8 shadow-elegant backdrop-blur-sm"
                >
                  <span className="absolute -top-4 left-6 rounded-full bg-burgundy px-3 py-1 font-serif text-sm text-burgundy-foreground">
                    Step {i + 1}
                  </span>
                  <Icon className="h-8 w-8 text-accent" strokeWidth={1.5} />
                  <h3 className="mt-4 font-serif text-2xl">{s.title}</h3>
                  <p className="mt-3 font-sans text-sm leading-relaxed text-foreground/80">
                    {s.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div
            data-reveal
            className="mx-auto mt-12 max-w-3xl rounded-sm border border-border bg-card/95 p-8 shadow-elegant backdrop-blur-sm"
          >
            <div className="flex items-start gap-4">
              <UserCheck className="mt-1 h-7 w-7 flex-shrink-0 text-accent" strokeWidth={1.5} />
              <div>
                <h3 className="font-serif text-2xl">How to Sign Your Letter</h3>
                <p className="mt-3 font-sans text-sm leading-relaxed text-foreground/80">
                  Everyone should sign with their <strong>full name</strong>:
                </p>
                <ul className="mt-3 space-y-2 font-sans text-sm leading-relaxed text-foreground/80">
                  <li>
                    <strong>Jews:</strong> full name and the full name of your mother.
                  </li>
                  <li>
                    <strong>Non-Jews:</strong> full name and the full name of your father.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container py-20 md:py-28">
        <div className="mx-auto max-w-2xl text-center" data-reveal>
          <h2 className="font-serif text-4xl md:text-5xl">Write to The Rebbe King Moshiach Now</h2>
          <div className="gold-divider mx-auto mt-6 w-24" />
          <p className="mt-6 font-serif text-lg italic leading-relaxed text-foreground/80">
            Submit your letter through the official Igrot Kodesh portal. Your message will be
            placed within The Rebbe King Moshiach's holy letters and opened with prayer.
          </p>
          <Button
            asChild
            size="lg"
            className="btn-royal mt-10 border-0 text-burgundy-foreground hover:text-burgundy-foreground"
          >
            <a href={EXTERNAL_URL} target="_blank" rel="noopener noreferrer">
              Write to The Rebbe King Moshiach
              <ExternalLink className="ml-2 h-4 w-4" />
            </a>
          </Button>
          <p className="mt-4 font-sans text-xs uppercase tracking-widest text-muted-foreground">
            Opens igrot.com in a new tab
          </p>
        </div>
      </section>
    </Layout>
  );
};

export default IgrotKodesh;
