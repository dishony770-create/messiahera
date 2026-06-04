import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { NewsletterSignup } from "@/components/NewsletterSignup";

export const Footer = () => {
  const { t } = useTranslation("footer");
  const { t: tn } = useTranslation("nav");
  const { t: tc } = useTranslation("common");
  return (
    <footer className="relative overflow-hidden border-t border-border bg-primary text-primary-foreground">
      {/* Decorative sparkle field */}
      <div
        aria-hidden
        className="bg-sparkle pointer-events-none absolute inset-0 opacity-60"
      />
      {/* Soft gold halo at top */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-radial-glow"
      />

      <div className="container relative py-14">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link
              to="/"
              aria-label="MessiahEra — home"
              className="inline-flex items-center gap-3"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              <h3 className="inline-flex items-baseline gap-2.5">
                <span className="shimmer-on-hover font-serif text-2xl text-gold-shine">MESSIAH</span>
                <span className="font-mono text-sm font-bold uppercase tracking-[0.3em] text-[hsl(220_70%_70%)]">era</span>
              </h3>
            </Link>
            <p className="mt-4 max-w-md font-sans text-base leading-[1.8] text-primary-foreground/80">
              {t("tagline")}
            </p>
          </div>

          <div>
            <h4 className="font-serif text-xl font-bold text-accent">{t("explore")}</h4>
            <ul className="mt-4 space-y-3 font-sans text-base">
              <li><Link to="/the-rebbe" className="story-link hover:text-gold-shine">{tn("theRebbe")}</Link></li>
              <li><Link to="/seven-laws" className="story-link hover:text-gold-shine">{tn("sevenLaws")}</Link></li>
              <li><Link to="/igrot-kodesh" className="story-link hover:text-gold-shine">{tn("igrot")}</Link></li>
              <li><Link to="/articles" className="story-link hover:text-gold-shine">{tn("articles")}</Link></li>
              <li><Link to="/contact" className="story-link hover:text-gold-shine">{tn("contact")}</Link></li>
              <li><Link to="/donate" className="story-link hover:text-gold-shine">{tc("donate")}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-xl font-bold text-accent">{t("newsletter")}</h4>
            <p className="mt-4 font-sans text-sm leading-relaxed text-primary-foreground/75">
              {t("newsletterBlurb")}
            </p>
            <div className="mt-4">
              <NewsletterSignup variant="footer" />
            </div>
          </div>
        </div>

        <div className="relative mt-12 flex items-center justify-center" aria-hidden>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[hsl(var(--gold-rich))] to-transparent" />
          <span className="px-4 text-sm text-gold-shine">◆</span>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[hsl(var(--gold-rich))] to-transparent" />
        </div>
        <p className="mt-8 whitespace-pre-line text-center font-serif text-base italic leading-relaxed text-accent md:text-lg">
          {t("yechi")}
        </p>
        <p className="mt-6 text-center font-sans text-xs uppercase tracking-[0.3em] text-primary-foreground/60">
          {t("rights", { year: new Date().getFullYear() })}
        </p>
      </div>
    </footer>
  );
};
