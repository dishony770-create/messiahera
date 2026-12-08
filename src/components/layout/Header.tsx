import { Link, NavLink } from "react-router-dom";
import { useState } from "react";
import { Menu, X, Mail } from "lucide-react";
import { useTranslation } from "react-i18next";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { LanguageToggle } from "@/components/LanguageToggle";

export const Header = () => {
  const [open, setOpen] = useState(false);
  const { t } = useTranslation("nav");

  const nav = [
    { to: "/", label: t("home"), shortLabel: t("home") },
    { to: "/the-rebbe", label: t("theRebbe"), shortLabel: t("theRebbe") },
    { to: "/seven-laws", label: t("sevenLaws"), shortLabel: t("sevenLaws") },
    { to: "/community/join", label: t("joinLong"), shortLabel: t("join") },
    { to: "/articles", label: t("articles"), shortLabel: t("articles") },
    { to: "/qa", label: "Q&A", shortLabel: "Q&A" },
    { to: "/about", label: t("about"), shortLabel: t("about") },
  ];

  return (
    <Collapsible asChild open={open} onOpenChange={setOpen}>
      <header className="fixed top-0 left-0 right-0 z-50 w-full border-b border-border bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
        <div className="container flex h-16 items-center justify-between md:h-20">
          <Link
            to="/"
            className="group flex items-center gap-2"
            onClick={() => {
              setOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            aria-label="MessiahEra — home"
          >
            <span className="inline-flex items-baseline gap-2">
              <span className="font-serif text-xl font-bold text-foreground md:text-2xl">MESSIAH</span>
              <span className="bg-brand-text font-serif text-xl font-bold italic md:text-2xl">era</span>
            </span>
          </Link>

          <nav aria-label="Primary" className="ml-4 hidden items-center gap-3 xl:flex 2xl:ml-6 2xl:gap-5">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === "/"}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-full border px-3 py-1.5 font-sans text-xs uppercase tracking-wider transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background 2xl:px-4 2xl:text-sm 2xl:tracking-widest ${
                    isActive
                      ? "border-accent bg-accent/15 text-accent shadow-[0_0_0_1px_hsl(var(--accent)/0.4)]"
                      : "border-border/60 text-foreground/80 hover:border-accent hover:bg-accent/10 hover:text-accent"
                  }`
                }
              >
                {n.shortLabel}
              </NavLink>
            ))}
            <LanguageToggle />
            <NavLink
              to="/contact"
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded-full border px-4 py-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                  isActive
                    ? "border-accent bg-accent/15 text-accent shadow-[0_0_0_1px_hsl(var(--accent)/0.4)]"
                    : "border-border/60 text-foreground/80 hover:border-accent hover:bg-accent/10 hover:text-accent"
                }`
              }
              aria-label={t("contact")}
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span className="text-sm font-medium">{t("contact")}</span>
            </NavLink>
          </nav>

          <div className="flex items-center gap-1 xl:hidden">
            <NavLink
              to="/contact"
              className={({ isActive }) =>
                `rounded-full border p-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                  isActive
                    ? "border-accent bg-accent/15 text-accent shadow-[0_0_0_1px_hsl(var(--accent)/0.4)]"
                    : "border-border/60 text-foreground/80 hover:border-accent hover:bg-accent/10 hover:text-accent"
                }`
              }
              aria-label={t("contact")}
            >
              <Mail className="h-4 w-4" />
            </NavLink>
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
                    isActive ? "border-l-2 border-l-accent bg-accent/10 pl-3 text-accent" : "text-foreground/85"
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
        </CollapsibleContent>
      </header>
    </Collapsible>
  );
};
