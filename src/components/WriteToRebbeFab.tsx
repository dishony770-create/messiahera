import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { PenLine } from "lucide-react";
import { useTranslation } from "react-i18next";

const LABELS: Record<string, string> = {
  he: "כתוב לרבי",
  fr: "Écrire au Rabbi",
  en: "Write to the Rebbe",
};

export const WriteToRebbeFab = () => {
  const { i18n } = useTranslation();
  const { pathname } = useLocation();
  const [expanded, setExpanded] = useState(true);

  // Show the label for a few seconds on every page open, then collapse to the pen icon.
  useEffect(() => {
    setExpanded(true);
    const id = window.setTimeout(() => setExpanded(false), 4000);
    return () => window.clearTimeout(id);
  }, [pathname]);

  if (pathname.startsWith("/admin") || pathname === "/igrot-kodesh") return null;
  const lang = (i18n.language || "en").slice(0, 2);
  const label = LABELS[lang] ?? LABELS.en;

  return (
    <Link
      to="/igrot-kodesh"
      aria-label={label}
      title={label}
      data-expanded={expanded}
      className="group fixed bottom-5 end-5 z-40 inline-flex h-12 items-center rounded-full border border-accent/60 bg-burgundy px-3 font-sans text-sm font-semibold text-burgundy-foreground shadow-elegant transition-all duration-500 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background md:bottom-8 md:end-8"
    >
      <PenLine className="h-5 w-5 shrink-0 text-[hsl(var(--accent))] transition-transform group-hover:rotate-[-12deg]" aria-hidden="true" />
      <span
        className={`overflow-hidden whitespace-nowrap transition-all duration-500 ease-out group-hover:ms-2 group-hover:max-w-[12rem] group-hover:opacity-100 group-focus-visible:ms-2 group-focus-visible:max-w-[12rem] group-focus-visible:opacity-100 ${
          expanded ? "ms-2 max-w-[12rem] opacity-100" : "ms-0 max-w-0 opacity-0"
        }`}
      >
        {label}
      </span>
    </Link>
  );
};
