import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { noahideLawsExpanded } from "@/data/noahideExpanded";

const NoahideLawsExpanded = () => {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0 });
      return;
    }
    const id = hash.slice(1);
    // small delay so the section is rendered before scrolling
    const t = setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
    return () => clearTimeout(t);
  }, [hash]);

  return (
    <Layout>
      <Seo
        title="The Seven Noahide Laws — Expanded"
        description="An in-depth look at the Seven Noahide Laws given by G-d to all humanity through Noah and reaffirmed at Sinai — the moral foundation of a redeemed world."
        canonicalPath="/seven-laws/expanded"
      />
      <article className="bg-gradient-parchment">
        <header className="container pt-16 pb-10 md:pt-24 md:pb-14 text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-accent">
            A Divine Blueprint
          </p>
          <h1 className="mt-3 font-serif text-4xl leading-tight md:text-6xl">
            The Seven Noahide Laws
          </h1>
          <div className="gold-divider mx-auto my-6 w-24" />
          <p className="mx-auto max-w-2xl font-serif text-lg leading-relaxed text-foreground/80 md:text-xl">
            An expanded look at each of the seven universal commandments — the
            moral foundation given by G-d to all of humanity.
          </p>
          <Link
            to="/seven-laws"
            className="mt-8 inline-flex items-center gap-2 text-sm uppercase tracking-[0.25em] text-accent hover:text-accent/80"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to overview
          </Link>
        </header>

        {/* Anchor navigation */}
        <nav
          aria-label="Jump to a law"
          className="container pb-12 md:pb-16"
        >
          <ol className="mx-auto grid max-w-4xl grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {noahideLawsExpanded.map((law) => (
              <li key={law.slug}>
                <a
                  href={`#${law.slug}`}
                  className="flex items-baseline gap-3 rounded-sm border border-accent/20 bg-background/50 px-4 py-3 transition hover:border-accent hover:bg-background"
                >
                  <span className="font-serif text-2xl text-accent">
                    {law.num}
                  </span>
                  <span className="font-serif text-base text-foreground">
                    {law.shortNav}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* Full sections */}
        <div className="container pb-24 md:pb-32">
          <div className="mx-auto max-w-3xl space-y-20 md:space-y-28">
            {noahideLawsExpanded.map((law) => (
              <section
                key={law.slug}
                id={law.slug}
                className="scroll-mt-24"
                aria-labelledby={`${law.slug}-title`}
              >
                <p className="font-serif text-6xl leading-none text-accent md:text-7xl">
                  {law.num}
                </p>
                <h2
                  id={`${law.slug}-title`}
                  className="mt-2 font-serif text-3xl leading-tight text-primary md:text-4xl"
                >
                  {law.title}
                </h2>
                <p className="mt-2 font-serif text-lg italic text-foreground/70 md:text-xl">
                  {law.subtitle}
                </p>
                <div className="gold-divider my-6 w-16" />

                <div className="space-y-6">
                  {law.sections.map((s, i) => (
                    <div key={i}>
                      <h3 className="font-serif text-xl text-primary md:text-2xl">
                        {s.heading}
                      </h3>
                      <div className="mt-2 space-y-4 font-serif text-base leading-relaxed text-foreground/85 md:text-lg">
                        {s.body.split("\n\n").map((p, j) => (
                          <p key={j}>{p}</p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-10 text-right">
                  <a
                    href="#top"
                    onClick={(e) => {
                      e.preventDefault();
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="text-xs uppercase tracking-[0.25em] text-accent hover:text-accent/80"
                  >
                    Back to top
                  </a>
                </div>
              </section>
            ))}
          </div>
        </div>
      </article>
    </Layout>
  );
};

export default NoahideLawsExpanded;
