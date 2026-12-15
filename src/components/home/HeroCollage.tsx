import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import snow770 from "@/assets/hero/lubavitch-770-snow-compressed.webp.asset.json";
import closeup from "@/assets/hero/rebbe-closeup-compressed.webp.asset.json";

import mainPhoto from "@/assets/hero/hero-rebbe-compressed.webp.asset.json";

// Keep index.html’s critical preload in sync with this asset.
const MAIN = mainPhoto.url;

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
        <Link to="/the-rebbe" aria-label={t("heroAlt")} className="block focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-ring focus-visible:-outline-offset-[3px]">
          <img src={MAIN} alt={t("heroAlt")} width={1920} height={1353} fetchPriority="high" loading="eager" decoding="async"
          className="no-round h-[52vh] min-h-[320px] w-full object-cover object-[58%_30%]" />
        </Link>
        <div className="h-1.5 bg-accent" aria-hidden />
        <div className="grid grid-cols-2 gap-1.5">
          <Link to="/the-rebbe" aria-label={t("heroAltCloseup")} className="block focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-ring focus-visible:-outline-offset-[3px]">
          <img src={closeup.url} alt={t("heroAltCloseup")} width={1000} height={598} loading="lazy" decoding="async"
            className="no-round h-40 w-full object-cover object-[50%_40%]" />
        </Link>
          <Link to="/770" aria-label={t("heroAlt770")} className="block focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-ring focus-visible:-outline-offset-[3px]">
          <img src={snow770.url} alt={t("heroAlt770")} width={720} height={480} loading="lazy" decoding="async"
            className="no-round h-40 w-full object-cover object-[50%_55%]" />
        </Link>
        </div>
      </div>

      {/* Desktop: diagonal collage */}
      <div className="relative hidden h-[78vh] min-h-[520px] md:block">
        <Link to="/the-rebbe" aria-label={t("heroAlt")} className="absolute inset-y-0 start-0 h-full w-[66%] ltr:[clip-path:polygon(0_0,97%_0,78.8%_100%,0_100%)] rtl:[clip-path:polygon(3%_0,100%_0,100%_100%,21.2%_100%)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-ring focus-visible:-outline-offset-[3px]">
          <img src={MAIN} alt={t("heroAlt")} width={1920} height={1353} fetchPriority="high" loading="eager" decoding="async"
          className="no-round object-cover object-[62%_28%] h-full w-full" />
        </Link>
        <Link to="/the-rebbe" aria-label={t("heroAltCloseup")} className="absolute inset-y-0 end-0 h-1/2 w-[48%] ltr:[clip-path:polygon(25%_0,100%_0,100%_100%,12.5%_100%)] rtl:[clip-path:polygon(0_0,75%_0,87.5%_100%,0_100%)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-ring focus-visible:-outline-offset-[3px]">
          <img src={closeup.url} alt={t("heroAltCloseup")} width={1000} height={598} loading="lazy" decoding="async"
          className="no-round object-cover object-[50%_40%] h-full w-full" />
        </Link>
        <Link to="/770" aria-label={t("heroAlt770")} className="absolute bottom-0 end-0 h-1/2 w-[48%] ltr:[clip-path:polygon(12.5%_0,100%_0,100%_100%,0_100%)] rtl:[clip-path:polygon(0_0,87.5%_0,100%_100%,0_100%)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-ring focus-visible:-outline-offset-[3px]">
          <img src={snow770.url} alt={t("heroAlt770")} width={720} height={480} loading="lazy" decoding="async"
          className="no-round object-cover object-[50%_55%] h-full w-full" />
        </Link>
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
