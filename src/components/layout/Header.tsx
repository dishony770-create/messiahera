import { Link, NavLink } from "react-router-dom";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const nav = [
  { to: "/", label: "Home" },
  { to: "/the-rebbe", label: "The Rebbe" },
  { to: "/moshiach", label: "Moshiach" },
  { to: "/geulah", label: "Geulah" },
  { to: "/770", label: "770" },
  { to: "/seven-laws", label: "7 Noahide Laws" },
  { to: "/articles", label: "Articles" },
  { to: "/about", label: "About" },
];

export const Header = () => {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="container flex h-16 items-center justify-between md:h-20">
        <Link to="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <span className="font-serif text-2xl font-semibold tracking-wide text-primary md:text-3xl">
            Geulah
          </span>
          <span className="hidden text-xs uppercase tracking-[0.3em] text-accent md:inline">
            · The Redemption
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === "/"}
              className={({ isActive }) =>
                `font-sans text-sm uppercase tracking-widest transition-colors hover:text-accent ${
                  isActive ? "text-accent" : "text-foreground/80"
                }`
              }
            >
              {n.label}
            </NavLink>
          ))}
          <Button asChild variant="default" className="bg-burgundy text-burgundy-foreground hover:bg-burgundy/90">
            <Link to="/donate">Donate</Link>
          </Button>
        </nav>

        <button
          className="md:hidden"
          aria-label="Toggle menu"
          onClick={() => setOpen((s) => !s)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border bg-background md:hidden">
          <nav className="container flex flex-col py-4">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === "/"}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `py-3 font-sans text-sm uppercase tracking-widest ${
                    isActive ? "text-accent" : "text-foreground/80"
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
            <Button asChild className="mt-3 bg-burgundy text-burgundy-foreground hover:bg-burgundy/90">
              <Link to="/donate" onClick={() => setOpen(false)}>Donate</Link>
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
};
