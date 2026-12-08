import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { SOCIAL_LINKS, SocialIcon } from "@/components/social/SocialLinks";

export const Footer = () => {
  const { t } = useTranslation("footer");
  const { t: tn } = useTranslation("nav");
  const links = [
    ["/the-rebbe", tn("theRebbe")],
    ["/seven-laws", tn("sevenLaws")],
    ["/igrot-kodesh", tn("igrot")],
    ["/articles", tn("articles")],
    ["/contact", tn("contact")],
  ] as const;
  return (
    <footer className="vision-theme border-t border-[var(--v-border)] bg-white pb-10 pt-16 text-[var(--v-text)]">
      <div className="container">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1.2fr]">
          <div>
            <Link to="/" aria-label="MessiahEra — home" className="inline-block font-serif text-2xl font-bold">
              MESSIAH<span className="v-grad-text">era</span>
            </Link>
            <p className="mt-3 max-w-md text-[0.95rem] leading-relaxed text-[var(--v-muted)]">{t("tagline")}</p>
            <div className="mt-5 flex gap-3">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.key}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="v-foot-social grid h-11 w-11 place-items-center rounded-full"
                >
                  <SocialIcon path={s.path} className="h-[18px] w-[18px]" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="v-foot-h">{t("explore")}</h4>
            <ul className="grid gap-2 text-[0.95rem]">
              {links.map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="inline-block py-1 text-[var(--v-muted)] transition-colors hover:text-[var(--v-purple)]">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="v-foot-h">{t("newsletter")}</h4>
            <p className="text-[0.95rem] text-[var(--v-muted)]">{t("newsletterBlurb")}</p>
            <div className="mt-4">
              <NewsletterSignup variant="footer" />
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-[var(--v-border)] pt-6 text-center text-sm text-[var(--v-muted)]">
          <p className="whitespace-pre-line font-serif text-lg italic text-[var(--v-purple-deep)]">{t("yechi")}</p>
          <p className="mt-3">{t("rights", { year: new Date().getFullYear() })}</p>
        </div>
      </div>
    </footer>
  );
};
