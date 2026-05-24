import { useEffect } from "react";
import { useTranslation } from "react-i18next";

import { RTL_LANGUAGES, type SupportedLanguage } from "@/i18n";

/**
 * Syncs <html lang> and <html dir> with the active i18n language.
 * Mount once near the app root.
 */
export const HtmlLangSync = () => {
  const { i18n } = useTranslation();
  useEffect(() => {
    const apply = (lng: string) => {
      const base = (lng?.split("-")[0] as SupportedLanguage) || "en";
      const dir = RTL_LANGUAGES.includes(base) ? "rtl" : "ltr";
      if (typeof document !== "undefined") {
        document.documentElement.lang = base;
        document.documentElement.dir = dir;
      }
    };
    apply(i18n.language);
    i18n.on("languageChanged", apply);
    return () => {
      i18n.off("languageChanged", apply);
    };
  }, [i18n]);
  return null;
};
