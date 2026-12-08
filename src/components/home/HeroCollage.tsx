import { useTranslation } from "react-i18next";
import snow770 from "@/assets/hero/lubavitch-770-snow.webp.asset.json";
import closeup from "@/assets/hero/rebbe-closeup.webp.asset.json";

// Main photo stays in /public so index.html can preload it (fast first paint).
const MAIN = "/hero-rebbe.webp";

/**
 * Home hero photo collage.
 * Desktop: three photos cut on a diagonal, with a yellow seam along the cut.
 * Mobile: main photo on top, the two others side by side below it.
 */
export const HeroCollage = () => {
  const { t } = useTranslation("home");
  return (
    <section aria-label={t("heroAlt")} className="relative isolate overflow-hidden bg-background">
      {/* Mobile: stacked */}
      <div className="md:hidden">
        <img src={MAIN} alt={t("heroAlt")} width={1920} height={1353} fetchPriority="high" loading="eager" decoding="async"
          className="no-round h-[52vh] min-h-[320px] w-full object-cover object-[58%_30%]" />
        <div className="h-1.5 bg-accent" aria-hidden />
        <div className="grid grid-cols-2 gap-1.5">
          <img src={closeup.url} alt={t("heroAltCloseup")} width={1000} height={598} loading="lazy" decoding="async"
            className="no-round h-40 w-full object-cover object-[50%_40%]" />
          <img src={snow770.url} alt={t("heroAlt770")} width={720} height={480} loading="lazy" decoding="async"
            className="no-round h-40 w-full object-cover object-[50%_55%]" />
        </div>
      </div>

      {/* Desktop: diagonal collage */}
      <div className="relative hidden h-[78vh] min-h-[520px] md:block">
        <img src={MAIN} alt={t("heroAlt")} width={1920} height={1353} fetchPriority="high" loading="eager" decoding="async"
          className="no-round absolute inset-y-0 start-0 h-full w-[66%] object-cover object-[62%_28%] ltr:[clip-path:polygon(0_0,97%_0,78.8%_100%,0_100%)] rtl:[clip-path:polygon(3%_0,100%_0,100%_100%,21.2%_100%)]" />
        <img src={closeup.url} alt={t("heroAltCloseup")} width={1000} height={598} loading="lazy" decoding="async"
          className="no-round absolute inset-y-0 end-0 h-1/2 w-[48%] object-cover object-[50%_40%] ltr:[clip-path:polygon(25%_0,100%_0,100%_100%,12.5%_100%)] rtl:[clip-path:polygon(0_0,75%_0,87.5%_100%,0_100%)]"
        />
        <img src={snow770.url} alt={t("heroAlt770")} width={720} height={480} loading="lazy" decoding="async"
          className="no-round absolute bottom-0 end-0 h-1/2 w-[48%] object-cover object-[50%_55%] ltr:[clip-path:polygon(12.5%_0,100%_0,100%_100%,0_100%)] rtl:[clip-path:polygon(0_0,87.5%_0,100%_100%,0_100%)]"
        />
        {/* Yellow diagonal seam + thin divider between the two right photos */}
        <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full rtl:-scale-x-100" viewBox="0 0 100 100" preserveAspectRatio="none">
          <line x1="64" y1="0" x2="52" y2="100" stroke="hsl(var(--accent))" strokeWidth="6" vectorEffect="non-scaling-stroke" />
          <line x1="58" y1="50" x2="100" y2="50" stroke="hsl(var(--background))" strokeWidth="4" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-background" />
      </div>
    </section>
  );
};
