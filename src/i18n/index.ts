import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import enCommon from "./locales/en/common.json";
import enNav from "./locales/en/nav.json";
import enFooter from "./locales/en/footer.json";
import enHome from "./locales/en/home.json";
import enStartHere from "./locales/en/startHere.json";
import enNoahide from "./locales/en/noahide.json";
import enNewsletter from "./locales/en/newsletter.json";
import enArticles from "./locales/en/articles.json";
import enPages from "./locales/en/pages.json";
import enTopics from "./locales/en/topics.json";

import heCommon from "./locales/he/common.json";
import heNav from "./locales/he/nav.json";
import heFooter from "./locales/he/footer.json";
import heHome from "./locales/he/home.json";
import heStartHere from "./locales/he/startHere.json";
import heNewsletter from "./locales/he/newsletter.json";
import heArticles from "./locales/he/articles.json";
import hePages from "./locales/he/pages.json";
import heTopics from "./locales/he/topics.json";

import frCommon from "./locales/fr/common.json";
import frNav from "./locales/fr/nav.json";
import frFooter from "./locales/fr/footer.json";
import frHome from "./locales/fr/home.json";
import frStartHere from "./locales/fr/startHere.json";
import frNoahide from "./locales/fr/noahide.json";
import frNewsletter from "./locales/fr/newsletter.json";
import frArticles from "./locales/fr/articles.json";
import frPages from "./locales/fr/pages.json";
import frTopics from "./locales/fr/topics.json";


export const SUPPORTED_LANGUAGES = ["en", "he", "fr"] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const RTL_LANGUAGES: SupportedLanguage[] = ["he"];

const resources = {
  en: {
    common: enCommon,
    nav: enNav,
    footer: enFooter,
    home: enHome,
    startHere: enStartHere,
    noahide: enNoahide,
    newsletter: enNewsletter,
    articles: enArticles,
    pages: enPages,
    topics: enTopics,
  },
  he: {
    common: heCommon,
    nav: heNav,
    footer: heFooter,
    home: heHome,
    startHere: heStartHere,
    noahide: enNoahide,
    newsletter: heNewsletter,
    articles: heArticles,
    pages: hePages,
    topics: heTopics,
  },
  fr: {
    common: frCommon,
    nav: frNav,
    footer: frFooter,
    home: frHome,
    startHere: frStartHere,
    noahide: frNoahide,
    newsletter: frNewsletter,
    articles: frArticles,
    pages: frPages,
    topics: frTopics,
  },
};

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "en",
    supportedLngs: SUPPORTED_LANGUAGES as unknown as string[],
    ns: ["common", "nav", "footer", "home", "startHere", "noahide", "newsletter", "articles", "pages", "topics"],

    defaultNS: "common",
    interpolation: { escapeValue: false },
    detection: {
      order: ["localStorage", "navigator", "htmlTag"],
      lookupLocalStorage: "i18nextLng",
      caches: ["localStorage"],
    },
    react: { useSuspense: false },
  });

export default i18n;
