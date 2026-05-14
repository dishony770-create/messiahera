import { Link, NavLink } from "react-router-dom";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

const nav = [
  { to: "/", label: "Home", shortLabel: "Home" },
  { to: "/the-rebbe", label: "The Rebbe", shortLabel: "The Rebbe" },
  { to: "/moshiach", label: "Moshiach & Era of Redemption", shortLabel: "Moshiach" },
  { to: "/770", label: "770", shortLabel: "770" },
  { to: "/igrot-kodesh", label: "Letter from the Rebbe", shortLabel: "Igrot Kodesh" },
  { to: "/seven-laws", label: "7 Noahide Laws", shortLabel: "7 Noahide Laws" },
  { to: "/articles", label: "Articles", shortLabel: "Articles" },
  { to: "/about", label: "About", shortLabel: "About" },
  { to: "/contact", label: "Contact", shortLabel: "Contact" },
];

export const Header = () => {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="container flex h-16 items-center justify-between md:h-20">
        <Link to="/" className="group flex items-center gap-2" onClick={() => setOpen(false)}>
          <span className="shimmer-on-hover font-serif text-2xl font-semibold tracking-wide text-primary md:text-3xl">
            MOSHIACHLIFE
          </span>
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
          <Button
            asChild
            className="btn-royal border-0 px-3 font-sans text-xs uppercase tracking-wider hover:text-burgundy-foreground 2xl:px-4 2xl:text-sm 2xl:tracking-widest"
          >
            <Link to="/donate">Donate</Link>
          </Button>
        </nav>

        <button
          type="button"
          className="rounded-sm p-2 text-foreground/80 transition-colors hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background xl:hidden"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((s) => !s)}
        >
          {open ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
        </button>
      </div>

      {open && (
        <div
          id="mobile-nav"
          className="border-t border-border bg-background/95 shadow-lg backdrop-blur xl:hidden"
        >
          <nav aria-label="Mobile" className="container flex flex-col py-3">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === "/"}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `block rounded-sm border-b border-border/40 px-2 py-3.5 font-sans text-base uppercase tracking-widest transition-colors last:border-b-0 hover:bg-accent/5 hover:text-accent ${
                    isActive ? "text-accent" : "text-foreground/85"
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
            <Button
              asChild
              className="btn-royal mt-4 h-12 border-0 text-base uppercase tracking-widest hover:text-burgundy-foreground"
            >
              <Link to="/donate" onClick={() => setOpen(false)}>
                Donate
              </Link>
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
};
