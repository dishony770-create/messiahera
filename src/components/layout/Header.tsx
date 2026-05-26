import { Link, NavLink } from "react-router-dom";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { LanguageToggle } from "@/components/LanguageToggle";
import logoMessiah from "@/assets/logo-messiah.png";

export const Header = () => {
  const [open, setOpen] = useState(false);
  const { t } = useTranslation("nav");
  const { t: tc } = useTranslation("common");

  const nav = [
    { to: "/", label: t("home"), shortLabel: t("home") },
    { to: "/the-rebbe", label: t("theRebbe"), shortLabel: t("theRebbe") },
    { to: "/moshiach", label: t("moshiachLong"), shortLabel: t("moshiach") },
    { to: "/770", label: t("770"), shortLabel: t("770") },
    { to: "/igrot-kodesh", label: t("igrotLong"), shortLabel: t("igrot") },
    { to: "/seven-laws", label: t("sevenLaws"), shortLabel: t("sevenLaws") },
    { to: "/community/join", label: t("joinLong"), shortLabel: t("join") },
    { to: "/articles", label: t("articles"), shortLabel: t("articles") },
    { to: "/about", label: t("about"), shortLabel: t("about") },
    { to: "/contact", label: t("contact"), shortLabel: t("contact") },
  ];

  return (
    <Collapsible asChild open={open} onOpenChange={setOpen}>
      <header className="fixed top-0 left-0 right-0 z-50 w-full border-b border-border bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
        <div className="container flex h-16 items-center justify-between md:h-20">
          <Link
            to="/"
            className="group flex items-baseline gap-1"
            onClick={() => {
              setOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            aria-label="MessiahEra — home"
          >
            <span className="shimmer-on-hover font-serif text-xl font-semibold uppercase tracking-[0.16em] text-primary md:text-3xl md:tracking-[0.18em]">
              Messiah
            </span>
            <span
              className="-ml-0.5 bg-gradient-to-br from-[hsl(var(--gold-rich))] via-[hsl(var(--gold-rich))] to-[hsl(var(--burgundy))] bg-clip-text text-3xl leading-[0.85] text-transparent transition-transform duration-500 group-hover:-rotate-3 md:text-5xl md:leading-[0.7]"
              style={{ fontFamily: "'Italianno', 'Pinyon Script', cursive" }}
            >era</span>
            <span className="hidden text-xs uppercase tracking-[0.3em] text-accent transition-colors group-hover:text-gold-rich 2xl:inline">
              · The Redemption
            </span>
          </Link>

          <nav aria-label="Primary" className="ml-4 hidden items-center gap-3 xl:flex 2xl:ml-6 2xl:gap-5">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === "/"}
                className={({ isActive }) =>
                  `story-link whitespace-nowrap font-sans text-xs uppercase tracking-wider transition-colors hover:text-accent 2xl:text-sm 2xl:tracking-widest ${
                    isActive ? "text-accent" : "text-foreground/80"
                  }`
                }
              >
                {n.shortLabel}
              </NavLink>
            ))}
            <LanguageToggle />
            <Button
              asChild
              className="btn-royal border-0 px-3 font-sans text-xs uppercase tracking-wider hover:text-burgundy-foreground 2xl:px-4 2xl:text-sm 2xl:tracking-widest"
            >
              <Link to="/donate">{tc("donate")}</Link>
            </Button>
          </nav>

          <div className="flex items-center gap-1 xl:hidden">
            <LanguageToggle />
            <CollapsibleTrigger asChild>
              <button
                type="button"
                className="rounded-sm p-2 text-foreground/80 transition-colors hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                aria-label={open ? "Close navigation menu" : "Open navigation menu"}
                aria-controls="mobile-nav"
              >
                <span className="relative block h-6 w-6">
                  <Menu
                    className={`absolute inset-0 h-6 w-6 transition-all duration-300 ${
                      open ? "rotate-90 scale-75 opacity-0" : "rotate-0 scale-100 opacity-100"
                    }`}
                    aria-hidden="true"
                  />
                  <X
                    className={`absolute inset-0 h-6 w-6 transition-all duration-300 ${
                      open ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-75 opacity-0"
                    }`}
                    aria-hidden="true"
                  />
                </span>
              </button>
            </CollapsibleTrigger>
          </div>
        </div>

        <CollapsibleContent
          id="mobile-nav"
          className="overflow-hidden border-t border-border bg-background/95 shadow-lg backdrop-blur data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down xl:hidden"
        >
          <nav aria-label="Mobile" className="container flex flex-col py-3">
            {nav.map((n, i) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === "/"}
                onClick={() => setOpen(false)}
                style={{ animationDelay: `${i * 40}ms`, animationFillMode: "both" }}
                className={({ isActive }) =>
                  `block animate-fade-in rounded-sm border-b border-border/40 px-2 py-3.5 font-sans text-base uppercase tracking-widest transition-all duration-200 last:border-b-0 hover:translate-x-1 hover:bg-accent/5 hover:text-accent ${
                    isActive ? "text-accent" : "text-foreground/85"
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
            <Button
              asChild
              className="btn-royal mt-4 h-12 animate-fade-in border-0 text-base uppercase tracking-widest hover:text-burgundy-foreground"
              style={{ animationDelay: `${nav.length * 40}ms`, animationFillMode: "both" }}
            >
              <Link to="/donate" onClick={() => setOpen(false)}>
                {tc("donate")}
              </Link>
            </Button>
          </nav>
        </CollapsibleContent>
      </header>
    </Collapsible>
  );
};
