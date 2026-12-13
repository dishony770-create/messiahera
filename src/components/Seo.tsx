import { brandedTitle, socialImage } from "@/lib/seo-titles";
import { usePageSeo } from "@/hooks/use-page-seo";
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

const SITE_NAME = "MESSIAHERA";
const DEFAULT_IMAGE = "/og-image.jpg";

const setMeta = (key: "name" | "property", keyValue: string, content: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${key}="${keyValue}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(key, keyValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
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

  const override = usePageSeo(canonicalPath ?? pathname);
  title = override?.seo_title?.trim() || title;
  description = override?.meta_description?.trim() || description;
  image = override?.og_image?.trim() || image;

  useEffect(() => {
    const fullTitle = brandedTitle(title);
    document.title = fullTitle;
    const desc = description;

    setMeta("name", "description", desc);
    setMeta("name", "robots", noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large");

    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const path = canonicalPath ?? pathname;
    const url = `${origin}${path}`;
    const imgUrl = socialImage(image, origin) || socialImage(DEFAULT_IMAGE, origin)!;

    setLink("canonical", url);

    setMeta("property", "og:title", fullTitle);
    setMeta("property", "og:description", desc);
    setMeta("property", "og:type", type);
    setMeta("property", "og:url", url);
    setMeta("property", "og:image", imgUrl);
    setMeta("property", "og:site_name", SITE_NAME);
    setMeta("property", "og:locale", "en_US");

    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", fullTitle);
    setMeta("name", "twitter:description", desc);
    setMeta("name", "twitter:image", imgUrl);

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
