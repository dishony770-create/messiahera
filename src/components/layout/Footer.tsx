import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const Footer = () => {
  return (
    <footer className="mt-24 border-t border-border bg-primary text-primary-foreground">
      <div className="container py-14">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <h3 className="font-serif text-2xl">Geulah</h3>
            <p className="mt-3 max-w-md font-sans text-sm leading-relaxed text-primary-foreground/75">
              [PLACEHOLDER: A short, elegant tagline about the mission of the site — to share the message of the Geulah and the Seven Noahide Laws with all humanity.]
            </p>
          </div>

          <div>
            <h4 className="font-serif text-lg text-accent">Explore</h4>
            <ul className="mt-3 space-y-2 font-sans text-sm">
              <li><Link to="/the-rebbe" className="hover:text-accent">The Rebbe</Link></li>
              <li><Link to="/seven-laws" className="hover:text-accent">7 Noahide Laws</Link></li>
              <li><Link to="/articles" className="hover:text-accent">Articles</Link></li>
              <li><Link to="/donate" className="hover:text-accent">Donate</Link></li>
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
                className="bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/50"
              />
              <Button type="submit" className="bg-accent text-accent-foreground hover:bg-accent/90">
                Join
              </Button>
            </form>
          </div>
        </div>

        <div className="gold-divider mt-12" />
        <p className="mt-8 text-center font-serif text-base italic leading-relaxed text-accent md:text-lg">
          Long live our Master, our Teacher and our Rebbe,
          <br />
          the King Messiah, forever
        </p>
        <p className="mt-6 text-center font-sans text-xs uppercase tracking-[0.3em] text-primary-foreground/60">
          © {new Date().getFullYear()} · [PLACEHOLDER: Organization name] · All rights reserved
        </p>
      </div>
    </footer>
  );
};
