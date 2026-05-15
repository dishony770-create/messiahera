// Runs before `vite dev` and `vite build` (predev/prebuild hooks).
// Writes public/sitemap.xml combining static routes, hand-authored
// articles, and any published CMS articles from Supabase.

import { writeFileSync } from "fs";
import { resolve } from "path";

const BASE_URL = "https://moshiachlife.com";

const SUPABASE_URL =
  process.env.VITE_SUPABASE_URL ?? "https://yeuwdmtqzxvporrlcxnu.supabase.co";
const SUPABASE_ANON_KEY =
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlldXdkbXRxenh2cG9ycmxjeG51Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg1MjQyODYsImV4cCI6MjA5NDEwMDI4Nn0.zYFLzIBXgxy41U-OSbVf6ZxmH4WyrpMLfBhc5J3AuYg";

interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?:
    | "always"
    | "hourly"
    | "daily"
    | "weekly"
    | "monthly"
    | "yearly"
    | "never";
  priority?: string;
}

// Static, indexable routes (mirrors src/App.tsx). Excludes /auth, /admin/*,
// /reset-password, /donate/thank-you, /contact/thank-you, /donate/manage,
// the /geulah → /moshiach redirect, and the * catch-all.
const staticEntries: SitemapEntry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/the-rebbe", changefreq: "monthly", priority: "0.9" },
  { path: "/moshiach", changefreq: "monthly", priority: "0.9" },
  { path: "/770", changefreq: "monthly", priority: "0.8" },
  { path: "/igrot-kodesh", changefreq: "monthly", priority: "0.8" },
  { path: "/seven-laws", changefreq: "monthly", priority: "0.9" },
  { path: "/seven-laws/expanded", changefreq: "monthly", priority: "0.7" },
  { path: "/articles", changefreq: "weekly", priority: "0.8" },
  { path: "/about", changefreq: "yearly", priority: "0.5" },
  { path: "/contact", changefreq: "yearly", priority: "0.6" },
  { path: "/donate", changefreq: "yearly", priority: "0.6" },
  { path: "/community/join", changefreq: "monthly", priority: "0.7" },
];

// Hand-authored articles in src/data/articles.tsx. Kept in sync manually
// because that module imports image assets that Node can't resolve.
const staticArticleSlugs = [
  "temple-in-exile",
  "does-science-contradict-the-torah",
  "science-and-moshiach",
  "source-of-happiness",
  "belief-one-name-one",
  "our-evolving-universe",
];

async function fetchCmsArticles(): Promise<{ slug: string; updated_at: string }[]> {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/cms_articles?select=slug,updated_at&status=eq.published`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
      },
    );
    if (!res.ok) {
      console.warn(`sitemap: CMS fetch failed (${res.status}); skipping CMS articles.`);
      return [];
    }
    return await res.json();
  } catch (e) {
    console.warn("sitemap: CMS fetch error; skipping CMS articles.", e);
    return [];
  }
}

function generateSitemap(entries: SitemapEntry[]) {
  const urls = entries.map((e) =>
    [
      `  <url>`,
      `    <loc>${BASE_URL}${e.path}</loc>`,
      e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${e.priority}</priority>` : null,
      `  </url>`,
    ]
      .filter(Boolean)
      .join("\n"),
  );

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...urls,
    `</urlset>`,
  ].join("\n");
}

async function main() {
  const cmsArticles = await fetchCmsArticles();
  const seen = new Set<string>(staticArticleSlugs);

  const articleEntries: SitemapEntry[] = [
    ...staticArticleSlugs.map((slug) => ({
      path: `/articles/${slug}`,
      changefreq: "monthly" as const,
      priority: "0.7",
    })),
    ...cmsArticles
      .filter((a) => a.slug && !seen.has(a.slug))
      .map((a) => ({
        path: `/articles/${a.slug}`,
        lastmod: a.updated_at?.slice(0, 10),
        changefreq: "monthly" as const,
        priority: "0.7",
      })),
  ];

  const all = [...staticEntries, ...articleEntries];
  writeFileSync(resolve("public/sitemap.xml"), generateSitemap(all));
  console.log(`sitemap.xml written (${all.length} entries, ${cmsArticles.length} from CMS)`);
}

main();
