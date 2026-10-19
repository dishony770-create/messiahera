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
  if (pathname.startsWith("/admin") || pathname === "/igrot-kodesh") return null;
  const lang = (i18n.language || "en").slice(0, 2);
  const label = LABELS[lang] ?? LABELS.en;

  return (
    <Link
      to="/igrot-kodesh"
      aria-label={label}
      className="group fixed bottom-5 end-5 z-40 inline-flex items-center gap-2 rounded-full border border-accent/60 bg-burgundy px-4 py-3 font-sans text-sm font-semibold text-burgundy-foreground shadow-elegant transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background md:bottom-8 md:end-8 md:px-5"
    >
      <PenLine className="h-5 w-5 text-accent transition-transform group-hover:rotate-[-12deg]" aria-hidden="true" />
      <span>{label}</span>
    </Link>
  );
};
