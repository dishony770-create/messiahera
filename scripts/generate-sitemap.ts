// Runs before `vite dev` and `vite build` (predev/prebuild hooks).
// Writes public/sitemap.xml combining static routes, hand-authored
// articles, and any published CMS articles from Supabase.
//
// Self-checks (fail the build if any of these regress):
//  1. Every <Route> in src/AppRoutes.tsx that isn't explicitly excluded must
//     either appear in `staticEntries` (static path) or have a
//     registered dynamic source that produced ≥1 entry.
//  2. No path in `staticEntries` may point at a route that no longer
//     exists in src/AppRoutes.tsx (catches "ghost" / archived pages).
//  3. No path may be excluded *and* listed in entries (catches stale
//     EXCLUDED_PATHS entries after a route was deleted).

import { writeFileSync, readFileSync } from "fs";
import { resolve } from "path";
import ts from "typescript";

const BASE_URL = "https://messiahera.com";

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

// Static, indexable routes (mirrors src/AppRoutes.tsx).
const staticEntries: SitemapEntry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/the-rebbe", changefreq: "monthly", priority: "0.9" },
  { path: "/moshiach", changefreq: "monthly", priority: "0.9" },
  { path: "/770", changefreq: "monthly", priority: "0.8" },
  { path: "/igrot-kodesh", changefreq: "monthly", priority: "0.8" },
  { path: "/seven-laws", changefreq: "monthly", priority: "0.9" },
  { path: "/seven-laws/expanded", changefreq: "monthly", priority: "0.7" },
  { path: "/articles", changefreq: "weekly", priority: "0.8" },
  { path: "/qa", changefreq: "weekly", priority: "0.8" },
  { path: "/about", changefreq: "yearly", priority: "0.5" },
  { path: "/contact", changefreq: "yearly", priority: "0.6" },
  
  { path: "/community/join", changefreq: "monthly", priority: "0.7" },
  { path: "/join", changefreq: "monthly", priority: "0.9" },
];

// Routes intentionally not indexed. Each entry documents *why* so future
// edits don't quietly drop a public page or keep a stale exclusion.
const EXCLUDED_PATHS: Record<string, string> = {
  "/geulah": "redirects to /moshiach",
  "/articles/:topic/:id": "legacy URL, redirects to /articles",
  "/contact/thank-you": "post-action confirmation",
  "/auth": "auth flow",
  "/reset-password": "auth flow",
  "/admin": "admin",
  "analytics": "admin (nested under /admin)",
  "views": "admin (nested under /admin)",
  "donations": "admin (nested under /admin)",
  "contacts": "admin (nested under /admin)",
  "articles": "admin (nested under /admin)",
  "articles/new": "admin (nested under /admin)",
  "articles/:id/edit": "admin (nested under /admin)",
  "newsletter": "admin (nested under /admin)",
  "community": "admin (nested under /admin)",
  "inbox": "admin (nested under /admin)",
  "gmail": "private Gmail assistant (nested under /admin)",
  "qa": "private Q&A management (nested under /admin)",
  "whatsapp": "admin (nested under /admin)",
  "users": "admin (nested under /admin)",
  "cron": "admin (nested under /admin)",
  "pages-seo": "private page SEO management (nested under /admin)",
  "audit-log": "admin (nested under /admin)",
  "*": "404 catch-all",
};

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

// Registered dynamic-route sources. Each entry:
//   pattern  — exact `path` as it appears in <Route path="…">
//   resolve  — async fn returning the concrete sitemap entries
// Self-check (1) requires every non-excluded dynamic route in App.tsx
// to have a matching pattern here.
type DynamicSource = {
  pattern: string;
  resolve: () => Promise<SitemapEntry[]>;
  /** True when the data source was unreachable (0 entries is then not a regression). */
  unreachable?: () => boolean;
};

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

const noahideLessonSlugs = [
  "belief-in-god",
  "respect-god",
  "respect-life",
  "respect-property",
  "respect-family",
  "respect-creatures",
  "judicial-system",
];

let qaUnreachable = false;
async function fetchQaSlugs(): Promise<{ slug: string; updated_at?: string }[]> {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/qa_items?select=slug,updated_at&published=eq.true&slug=not.is.null`,
      { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` } },
    );
    if (!res.ok) {
      console.warn(`sitemap: Q&A fetch failed (${res.status}); skipping Q&A pages.`);
      qaUnreachable = true;
      return [];
    }
    return await res.json();
  } catch (e) {
    console.warn("sitemap: Q&A fetch error; skipping Q&A pages.", e);
    qaUnreachable = true;
    return [];
  }
}

const dynamicSources: DynamicSource[] = [
  {
    pattern: "/qa/:slug",
    resolve: async () =>
      (await fetchQaSlugs()).map((q) => ({
        path: `/qa/${q.slug}`,
        lastmod: q.updated_at?.slice(0, 10),
        changefreq: "monthly" as const,
        priority: "0.7",
      })),
    unreachable: () => qaUnreachable,
  },
  {
    pattern: "/articles/:id",
    resolve: async () => {
      const cms = await fetchCmsArticles();
      const seen = new Set<string>(staticArticleSlugs);
      return [
        ...staticArticleSlugs.map((slug) => ({
          path: `/articles/${slug}`,
          changefreq: "monthly" as const,
          priority: "0.7",
        })),
        ...cms
          .filter((a) => a.slug && !seen.has(a.slug))
          .map((a) => ({
            path: `/articles/${a.slug}`,
            lastmod: a.updated_at?.slice(0, 10),
            changefreq: "monthly" as const,
            priority: "0.7",
          })),
      ];
    },
  },
  {
    pattern: "/seven-laws/:slug",
    resolve: async () =>
      noahideLessonSlugs.map((slug) => ({
        path: `/seven-laws/${slug}`,
        changefreq: "monthly" as const,
        priority: "0.8",
      })),
  },
];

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

// Parse `<Route path="…" …>` declarations from src/AppRoutes.tsx via the
// TypeScript AST so the sitemap stays in sync with the actual router
// config — and isn't fooled by JSX formatting (multi-line attrs,
// expression containers, comments, etc.).
function parseAppRoutes(): string[] {
  const src = readFileSync(resolve("src/AppRoutes.tsx"), "utf8");
  const sf = ts.createSourceFile(
    "AppRoutes.tsx",
    src,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const out: string[] = [];

  const tagName = (node: ts.JsxOpeningLikeElement): string => {
    const n = node.tagName;
    if (ts.isIdentifier(n)) return n.text;
    if (ts.isPropertyAccessExpression(n)) return n.name.text; // <Routes.Route …>
    return "";
  };

  const literalValue = (
    init: ts.JsxAttribute["initializer"],
  ): string | null => {
    if (!init) return null;
    if (ts.isStringLiteral(init)) return init.text;
    if (ts.isJsxExpression(init) && init.expression) {
      const e = init.expression;
      if (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e))
        return e.text;
    }
    return null;
  };

  const visit = (node: ts.Node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      if (tagName(node) === "Route") {
        for (const attr of node.attributes.properties) {
          if (
            ts.isJsxAttribute(attr) &&
            ts.isIdentifier(attr.name) &&
            attr.name.text === "path"
          ) {
            const v = literalValue(attr.initializer);
            if (v !== null) {
              out.push(v);
            } else {
              const { line } = sf.getLineAndCharacterOfPosition(
                attr.getStart(sf),
              );
              console.warn(
                `sitemap: <Route path={…}> with non-literal value at src/AppRoutes.tsx:${line + 1} — skipped`,
              );
            }
            break;
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  };

  visit(sf);
  return out;
}

const isDynamic = (p: string) => p.includes(":") || p === "*";

function runSelfChecks(
  appRoutes: string[],
  finalEntries: SitemapEntry[],
  dynamicCounts: Record<string, number>,
) {
  const errors: string[] = [];
  const appRouteSet = new Set(appRoutes);
  const staticPaths = new Set(staticEntries.map((e) => e.path));
  const dynamicPatterns = new Set(dynamicSources.map((s) => s.pattern));

  // 1. Every non-excluded route in App.tsx must be covered.
  for (const route of appRoutes) {
    if (route in EXCLUDED_PATHS) continue;
    if (isDynamic(route)) {
      if (!dynamicPatterns.has(route)) {
        errors.push(
          `dynamic route "${route}" exists in src/AppRoutes.tsx but has no registered source in dynamicSources[]`,
        );
      } else if (
        (dynamicCounts[route] ?? 0) === 0 &&
        !dynamicSources.find((s) => s.pattern === route)?.unreachable?.()
      ) {
        errors.push(
          `dynamic route "${route}" produced 0 entries — verify the data source returns real rows`,
        );
      }
    } else if (!staticPaths.has(route)) {
      errors.push(
        `static route "${route}" exists in src/AppRoutes.tsx but is missing from staticEntries (or add to EXCLUDED_PATHS with a reason)`,
      );
    }
  }

  // 2. Stale staticEntries pointing at routes that no longer exist.
  for (const path of staticPaths) {
    if (!appRouteSet.has(path)) {
      errors.push(
        `staticEntries contains "${path}" but no matching <Route> in src/AppRoutes.tsx (page archived?) — remove it`,
      );
    }
  }

  // 3. Stale EXCLUDED_PATHS entries.
  for (const path of Object.keys(EXCLUDED_PATHS)) {
    if (!appRouteSet.has(path)) {
      errors.push(
        `EXCLUDED_PATHS contains "${path}" but no matching <Route> in src/AppRoutes.tsx — remove it`,
      );
    }
  }

  // 4. Stale dynamicSources patterns.
  for (const pattern of dynamicPatterns) {
    if (!appRouteSet.has(pattern)) {
      errors.push(
        `dynamicSources contains pattern "${pattern}" but no matching <Route> in src/AppRoutes.tsx — remove it`,
      );
    }
  }

  // 5. Sanity: no excluded path accidentally rendered into the sitemap.
  for (const e of finalEntries) {
    if (e.path in EXCLUDED_PATHS) {
      errors.push(`sitemap entry "${e.path}" is also in EXCLUDED_PATHS — remove the exclusion or the entry`);
    }
  }

  if (errors.length) {
    console.error("\nsitemap: self-check failed:");
    for (const e of errors) console.error(`  ✗ ${e}`);
    console.error("");
    process.exit(1);
  }
}

async function main() {
  const dynamicCounts: Record<string, number> = {};
  const dynamicEntries: SitemapEntry[] = [];
  for (const src of dynamicSources) {
    const entries = await src.resolve();
    dynamicCounts[src.pattern] = entries.length;
    dynamicEntries.push(...entries);
  }

  const all = [...staticEntries, ...dynamicEntries];

  const appRoutes = parseAppRoutes();
  runSelfChecks(appRoutes, all, dynamicCounts);

  writeFileSync(resolve("public/sitemap.xml"), generateSitemap(all));

  const dynSummary = Object.entries(dynamicCounts)
    .map(([p, n]) => `${p}=${n}`)
    .join(", ");
  console.log(
    `sitemap.xml written (${all.length} entries; dynamic: ${dynSummary || "none"})`,
  );
}

main();
