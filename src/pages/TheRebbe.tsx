import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Section, Button } from "@/components/brand";
import rebbePortrait from "@/assets/rebbe-portrait.jpg";

type Part = { title: string; paragraphs: string[] };
const IDS = ["childhood", "generation", "ourgen", "prime", "eyes", "hands"];

const Ornament = () => (
  <div aria-hidden className="flex items-center gap-3 text-accent">
    <span className="h-[3px] w-16 rounded-full bg-gradient-to-l from-sky to-transparent rtl:bg-gradient-to-r" />◆
    <span className="h-[3px] w-16 rounded-full bg-gradient-to-r from-primary to-transparent rtl:bg-gradient-to-l" />
  </div>
);

const TheRebbe = () => {
  const { t } = useTranslation("pages");
  const { t: th } = useTranslation("home");
  const all = (t("theRebbe.sections", { returnObjects: true }) as Part[]) ?? [];
  const parts = all.slice(0, IDS.length);
  const deed = all[IDS.length];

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

      <section className="relative overflow-hidden bg-hero-glow pb-12 md:py-16">
        <div className="mx-auto grid max-w-[1080px] items-center gap-8 px-5 md:grid-cols-[1.05fr_.95fr] md:gap-14">
          <div className="text-center md:text-start">
            <span className="inline-block rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              {t("theRebbe.eyebrow")}
            </span>
            <h1 className="mt-5 font-serif text-6xl font-bold leading-none md:text-7xl lg:text-8xl">{t("theRebbe.title")}</h1>
            <p className="mt-2 bg-brand bg-clip-text font-serif text-3xl font-semibold italic text-transparent md:text-4xl">
              {t("theRebbe.subtitle")}
            </p>
            <div className="mt-6 flex justify-center md:justify-start"><Ornament /></div>
            <Button variant="ghost" asChild className="mt-8">
              <a href="#childhood">{t("theRebbe.beginReading")}</a>
            </Button>
          </div>
          <div className="-mx-5 -order-1 drop-shadow-[0_6px_0_hsl(var(--accent))] md:order-none md:mx-0 md:drop-shadow-[-8px_0_0_hsl(var(--accent))] md:rtl:drop-shadow-[8px_0_0_hsl(var(--accent))]">
            <figure className="m-0 aspect-[4/3.6] overflow-hidden bg-muted [clip-path:polygon(0_0,100%_0,100%_calc(100%-9vw),0_100%)] md:aspect-[1/1.08] md:[clip-path:polygon(16%_0,100%_0,100%_100%,0_100%)] md:rtl:[clip-path:polygon(0_0,84%_0,100%_100%,0_100%)]">
              <img src={rebbePortrait} alt={t("theRebbe.imageAlt")} fetchPriority="high" className="h-full w-full object-cover object-[48%_38%]" />
            </figure>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1080px] gap-10 px-5 py-14 md:grid-cols-[220px_1fr] md:gap-14 md:py-20">
        <aside aria-label={t("theRebbe.onThisPage")} className="hidden md:block">
          <nav className="sticky top-28">
            <p className="eyebrow mb-4">{t("theRebbe.onThisPage")}</p>
            <ol className="space-y-3 border-s-2 border-border ps-4 text-sm">
              {parts.map((s, i) => (
                <li key={s.title}><a href={`#${IDS[i]}`} className="text-muted-foreground transition-colors hover:text-primary">{s.title}</a></li>
              ))}
            </ol>
          </nav>
        </aside>

        <article className="max-w-[720px]">
          <p className="text-center font-serif text-sm text-muted-foreground">ב"ה</p>
          {parts.map((s, i) => (
            <section key={s.title} id={IDS[i]} className="mt-10 scroll-mt-28 first:mt-4 md:mt-16" data-reveal>
              <h2 className="font-serif text-3xl md:text-4xl">{s.title}</h2>
              <div aria-hidden className="mt-3 flex items-center gap-2 text-xs text-accent">◆<span className="h-0.5 w-12 rounded-full bg-gradient-to-r from-sky to-primary" /></div>
              <div className="mt-6 space-y-5 text-lg leading-8 text-foreground/85">
                {s.paragraphs.map((p, idx) =>
                  /^Maimonides|^הרמב"ם|^Maïmonide/.test(p) ? (
                    <blockquote key={idx} className="card-brand rounded-[20px] border border-border bg-card p-6 font-serif text-xl leading-8 shadow-card">{p}</blockquote>
                  ) : (
                    <p key={idx} className={i === 0 && idx === 0 ? "drop-cap" : undefined}>{p}</p>
                  ),
                )}
              </div>
            </section>
          ))}
        </article>
      </div>

      {deed && (
        <Section tone="band" id="deed" className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent">{deed.title}</p>
          <h2 className="mt-3 font-serif text-4xl text-white md:text-5xl">{deed.title}</h2>
          <blockquote className="mx-auto mt-6 max-w-[720px] font-serif text-xl leading-8 text-white/90">{deed.paragraphs[0]}</blockquote>
          <p className="mt-8 font-serif text-2xl font-semibold md:text-4xl">
            {deed.paragraphs[1]}
            <em className="mt-2 block text-accent">{deed.paragraphs[2]}</em>
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Button variant="cta" asChild><Link to="/community/join">{th("joinCommunity")} →</Link></Button>
            <Button variant="ghost" asChild className="border-white/40 bg-white/10 text-white hover:text-white"><Link to="/igrot-kodesh">{th("writeToRebbe")}</Link></Button>
          </div>
        </Section>
      )}
    </Layout>
  );
};

export default TheRebbe;
