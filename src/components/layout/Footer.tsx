import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const Footer = () => {
  return (
    <footer className="relative mt-24 overflow-hidden border-t border-border bg-primary text-primary-foreground">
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
            <h3 className="shimmer-on-hover inline-block font-serif text-2xl text-gold-shine">EraOfRedemption</h3>
            <p className="mt-3 max-w-md font-sans text-sm leading-relaxed text-primary-foreground/75">
              Preparing humanity for a new era of peace, purpose, and Divine unity
            </p>
          </div>

          <div>
            <h4 className="font-serif text-lg text-accent">Explore</h4>
            <ul className="mt-3 space-y-2 font-sans text-sm">
              <li><Link to="/the-rebbe" className="story-link hover:text-gold-shine">The Rebbe</Link></li>
              <li><Link to="/seven-laws" className="story-link hover:text-gold-shine">7 Noahide Laws</Link></li>
              <li><Link to="/igrot-kodesh" className="story-link hover:text-gold-shine">Igrot Kodesh</Link></li>
              <li><Link to="/articles" className="story-link hover:text-gold-shine">Articles</Link></li>
              <li><Link to="/contact" className="story-link hover:text-gold-shine">Contact</Link></li>
              <li><Link to="/donate" className="story-link hover:text-gold-shine">Donate</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-lg text-accent">Newsletter</h4>
            <p className="mt-3 font-sans text-xs text-primary-foreground/70">
              Weekly inspiration delivered to your inbox.
            </p>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => e.preventDefault()}
            >
              <Input
                type="email"
                placeholder="your@email.com"
                className="border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground placeholder:text-primary-foreground/50 focus-visible:ring-gold-rich"
              />
              <Button
                type="submit"
                className="btn-royal border-0 px-4 text-burgundy-foreground hover:text-burgundy-foreground"
              >
                Join
              </Button>
            </form>
          </div>
        </div>

        <div className="relative mt-12 flex items-center justify-center" aria-hidden>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[hsl(var(--gold-rich))] to-transparent" />
          <span className="px-4 text-sm text-gold-shine">◆</span>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[hsl(var(--gold-rich))] to-transparent" />
        </div>
        <p className="mt-8 text-center font-serif text-base italic leading-relaxed text-accent md:text-lg">
          Long live our Master, our Teacher and our Rebbe,
          <br />
          the King Messiah, forever
        </p>
        <p className="mt-6 text-center font-sans text-xs uppercase tracking-[0.3em] text-primary-foreground/60">
          © {new Date().getFullYear()} · moshiachlife.com · All rights reserved
        </p>
      </div>
    </footer>
  );
};
