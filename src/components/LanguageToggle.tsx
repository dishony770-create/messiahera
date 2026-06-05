import { Languages, Check } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from "@/i18n";

interface LanguageToggleProps {
  variant?: "header" | "mobile";
  className?: string;
}

const SHORT_LABELS: Record<SupportedLanguage, string> = {
  en: "EN",
  he: "עברית",
  fr: "FR",
};

const FULL_LABELS: Record<SupportedLanguage, string> = {
  en: "English",
  he: "עברית",
  fr: "Français",
};

export const LanguageToggle = ({ variant = "header", className = "" }: LanguageToggleProps) => {
  const { i18n, t } = useTranslation("common");
  const current = (i18n.language?.split("-")[0] as SupportedLanguage) || "en";

  const change = (lng: SupportedLanguage) => {
    if (lng !== current) void i18n.changeLanguage(lng);
  };

  const triggerBase =
    variant === "mobile"
      ? `flex w-full items-center justify-center gap-2 rounded-sm border border-accent/40 bg-card px-3 py-3 font-sans text-base uppercase tracking-widest text-primary transition-colors hover:bg-accent hover:text-accent-foreground ${className}`
      : "";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {variant === "mobile" ? (
          <button type="button" aria-label={t("language")} className={triggerBase}>
            <Languages className="h-4 w-4" aria-hidden />
            <span>{SHORT_LABELS[current]}</span>
          </button>
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={t("language")}
            className={`gap-1.5 px-2 font-sans text-xs uppercase tracking-wider text-foreground/80 hover:text-accent ${className}`}
          >
            <Languages className="h-4 w-4" aria-hidden />
            <span>{SHORT_LABELS[current]}</span>
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[10rem]">
        {SUPPORTED_LANGUAGES.map((lng) => (
          <DropdownMenuItem
            key={lng}
            onClick={() => change(lng)}
            className="flex items-center justify-between gap-3 font-sans text-sm"
          >
            <span>{FULL_LABELS[lng]}</span>
            {current === lng && <Check className="h-4 w-4 text-accent" aria-hidden />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
