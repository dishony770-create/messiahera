import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { NewsletterSignup } from "./NewsletterSignup";

const POPUP_DELAY_MS = 3 * 60 * 1000; // 3 minutes
const SESSION_KEY = "ml_newsletter_popup_session";
const SUBSCRIBED_KEY = "ml_newsletter_subscribed";

export const NewsletterPopup = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Don't show if already subscribed
    try {
      if (localStorage.getItem(SUBSCRIBED_KEY) === "1") return;
      // Don't show twice in same browser session
      if (sessionStorage.getItem(SESSION_KEY) === "1") return;
    } catch {
      /* ignore */
    }

    const timer = setTimeout(() => {
      try {
        if (localStorage.getItem(SUBSCRIBED_KEY) === "1") return;
      } catch {
        /* ignore */
      }
      setOpen(true);
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        /* ignore */
      }
    }, POPUP_DELAY_MS);

    return () => clearTimeout(timer);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="mb-2 text-center">
            <span className="font-sans text-xs uppercase tracking-[0.4em] text-burgundy-deep">
              MOSHIACHLIFE
            </span>
            <div
              className="mx-auto mt-2 h-px w-16 bg-gradient-to-r from-transparent via-[hsl(var(--gold-rich))] to-transparent"
              aria-hidden
            />
          </div>
          <DialogTitle className="text-center font-serif text-2xl font-normal">
            Join our weekly inspiration
          </DialogTitle>
          <DialogDescription className="text-center font-serif text-base italic text-muted-foreground">
            Get new articles, teachings of the Rebbe, and reflections on the
            Geulah delivered to your inbox each week.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-2">
          <NewsletterSignup variant="popup" onSuccess={() => setOpen(false)} />
          <p className="mt-3 text-center font-sans text-xs text-muted-foreground">
            One email per week. Unsubscribe anytime.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};
