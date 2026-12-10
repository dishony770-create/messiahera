import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { trackPageView } from "@/lib/analytics";

export const PageViewTracker = () => {
  const { pathname } = useLocation();
  const { i18n } = useTranslation();
  useEffect(() => {
    return trackPageView(pathname, i18n.language.split("-")[0]);
  }, [pathname]);
  return null;
};
