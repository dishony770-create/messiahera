import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { SocialLinks } from "@/components/social/SocialLinks";

export const SiteFooter = () => {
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
    <footer className="border-t border-border bg-card pb-10 pt-16 text-foreground">
      <div className="mx-auto max-w-[1080px] px-5">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1.2fr]">
          <div>
            <Link to="/" aria-label="MessiahEra — home" className="inline-block font-serif text-2xl font-bold">
              MESSIAH<em className="bg-brand-text">era</em>
            </Link>
            <p className="mt-3 max-w-md text-[0.95rem] leading-relaxed text-muted-foreground">{t("tagline")}</p>
            <SocialLinks variant="icons" className="mt-5" />
          </div>

          <div>
            <h4 className="eyebrow mb-4">{t("explore")}</h4>
            <ul className="grid gap-2 text-[0.95rem]">
              {links.map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="inline-block py-1 text-muted-foreground transition-colors hover:text-primary">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="eyebrow mb-4">{t("newsletter")}</h4>
            <p className="text-[0.95rem] text-muted-foreground">{t("newsletterBlurb")}</p>
            <div className="mt-4">
              <NewsletterSignup variant="footer" />
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-border pt-6 text-center text-sm text-muted-foreground">
          <p className="whitespace-pre-line font-serif text-lg italic text-purple-deep">{t("yechi")}</p>
          <p className="mt-3">{t("rights", { year: new Date().getFullYear() })}</p>
        </div>
      </div>
    </footer>
  );
};
