import { Languages } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from "@/i18n";

interface LanguageToggleProps {
  variant?: "header" | "mobile";
  className?: string;
}

export const LanguageToggle = ({ variant = "header", className = "" }: LanguageToggleProps) => {
  const { i18n, t } = useTranslation("common");
  const current = (i18n.language?.split("-")[0] as SupportedLanguage) || "en";
  const next = current === "he" ? "en" : "he";
  const label = next === "he" ? t("switchToHebrew") : t("switchToEnglish");

  const handleClick = () => {
    void i18n.changeLanguage(next);
  };

  if (variant === "mobile") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={`${t("language")}: ${label}`}
        className={`flex w-full items-center justify-center gap-2 rounded-sm border border-accent/40 bg-card px-3 py-3 font-sans text-base uppercase tracking-widest text-primary transition-colors hover:bg-accent hover:text-accent-foreground ${className}`}
      >
        <Languages className="h-4 w-4" aria-hidden />
        <span>{label}</span>
      </button>
    );
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={handleClick}
      aria-label={`${t("language")}: ${label}`}
      className={`gap-1.5 px-2 font-sans text-xs uppercase tracking-wider text-foreground/80 hover:text-accent ${className}`}
    >
      <Languages className="h-4 w-4" aria-hidden />
      <span>{label}</span>
    </Button>
  );
};

const _ = SUPPORTED_LANGUAGES;
void _;
