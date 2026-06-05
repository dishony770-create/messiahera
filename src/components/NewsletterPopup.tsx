import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { NewsletterSignup } from "./NewsletterSignup";

const POPUP_DELAY_MS = 3 * 60 * 1000;
const SESSION_KEY = "ml_newsletter_popup_session";
const SUBSCRIBED_KEY = "ml_newsletter_subscribed";
const DISMISSED_KEY = "ml_newsletter_popup_dismissed";

export const NewsletterPopup = () => {
  const { t } = useTranslation("pages");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(SUBSCRIBED_KEY) === "1") return;
      if (sessionStorage.getItem(SESSION_KEY) === "1") return;
      if (sessionStorage.getItem(DISMISSED_KEY) === "1") return;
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

  const handleClose = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(DISMISSED_KEY, "1");
    } catch {
      /* ignore */
    }
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label={t("newsletterUi.popupAria")}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center md:inset-x-auto md:bottom-6 md:right-6 md:justify-end"
    >
      <div className="pointer-events-auto w-full animate-in fade-in slide-in-from-bottom-4 duration-500 md:max-w-sm">
        <div className="relative border-t border-border bg-background/95 px-5 pb-5 pt-6 shadow-2xl backdrop-blur-md md:rounded-2xl md:border">
          <button
            type="button"
            onClick={handleClose}
            aria-label={t("newsletterUi.closeAria")}
            className="absolute right-3 top-3 rounded-full p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="mb-2 text-center">
            <span className="font-sans text-[0.65rem] uppercase tracking-[0.4em] text-burgundy-deep">
              MESSIAHERA
            </span>
            <div
              className="mx-auto mt-1.5 h-px w-12 bg-gradient-to-r from-transparent via-[hsl(var(--gold-rich))] to-transparent"
              aria-hidden
            />
          </div>

          <h2 className="text-center font-serif text-lg font-normal leading-snug">
            {t("newsletterUi.popupTitle")}
          </h2>
          <p className="mt-1 text-center font-serif text-sm italic text-muted-foreground">
            {t("newsletterUi.popupBody")}
          </p>

          <div className="mt-3">
            <NewsletterSignup variant="popup" onSuccess={() => setOpen(false)} />
            <p className="mt-2 text-center font-sans text-[0.7rem] text-muted-foreground">
              {t("newsletterUi.popupNote")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
