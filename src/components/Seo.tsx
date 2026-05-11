import { useEffect } from "react";
import { useLocation } from "react-router-dom";

type SeoProps = {
  title: string;
  description: string;
  /** Optional override canonical path; defaults to current pathname */
  canonicalPath?: string;
  /** Absolute or root-relative image URL for social cards */
  image?: string;
  /** "website" | "article" | etc. */
  type?: string;
  /** Optional JSON-LD structured data */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  /** noindex flag for utility pages */
  noindex?: boolean;
};

const SITE_NAME = "Geulah — The Redemption";
const DEFAULT_IMAGE = "/og-image.jpg";

const setMeta = (selector: string, attr: string, value: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement("meta");
    const [key, val] = selector.replace(/[\[\]"]/g, "").split("=");
    el.setAttribute(key, val);
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
};

const setLink = (rel: string, href: string) => {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
};

export const Seo = ({
  title,
  description,
  canonicalPath,
  image = DEFAULT_IMAGE,
  type = "website",
  jsonLd,
  noindex = false,
}: SeoProps) => {
  const { pathname } = useLocation();

  useEffect(() => {
    const fullTitle =
      title.length > 60 ? title.slice(0, 57) + "…" : title;
    document.title = `${fullTitle} | ${SITE_NAME}`;

    const desc = description.length > 158 ? description.slice(0, 155) + "…" : description;

    setMeta('meta[name="description"]', "content", desc);
    setMeta('meta[name="robots"]', "content", noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large");

    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const path = canonicalPath ?? pathname;
    const url = `${origin}${path}`;
    const imgUrl = image.startsWith("http") ? image : `${origin}${image}`;

    setLink("canonical", url);

    setMeta('meta[property="og:title"]', "content", fullTitle);
    setMeta('meta[property="og:description"]', "content", desc);
    setMeta('meta[property="og:type"]', "content", type);
    setMeta('meta[property="og:url"]', "content", url);
    setMeta('meta[property="og:image"]', "content", imgUrl);
    setMeta('meta[property="og:site_name"]', "content", SITE_NAME);
    setMeta('meta[property="og:locale"]', "content", "en_US");

    setMeta('meta[name="twitter:card"]', "content", "summary_large_image");
    setMeta('meta[name="twitter:title"]', "content", fullTitle);
    setMeta('meta[name="twitter:description"]', "content", desc);
    setMeta('meta[name="twitter:image"]', "content", imgUrl);

    // JSON-LD
    const existing = document.head.querySelector<HTMLScriptElement>(
      'script[type="application/ld+json"][data-seo="page"]',
    );
    if (existing) existing.remove();
    if (jsonLd) {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.setAttribute("data-seo", "page");
      script.text = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }
  }, [title, description, canonicalPath, image, type, jsonLd, noindex, pathname]);

  return null;
};

export default Seo;
