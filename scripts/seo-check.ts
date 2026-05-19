/**
 * Automated SEO validator. Runs as part of `prebuild`, so every Lovable
 * publish executes it. Exits with code 1 if any required check fails;
 * warnings are printed but don't block the build.
 *
 * Pure Node — no external deps, no network.
 */

import { readFileSync, existsSync, readdirSync, statSync } from "fs";
import { resolve, join, relative } from "path";

const ROOT = process.cwd();
const CANONICAL_HOST = "messiahera.com";

type Level = "pass" | "warn" | "fail";
type Result = { level: Level; check: string; detail?: string; where?: string };

const results: Result[] = [];
const pass = (check: string, where?: string) => results.push({ level: "pass", check, where });
const warn = (check: string, detail?: string, where?: string) =>
  results.push({ level: "warn", check, detail, where });
const fail = (check: string, detail?: string, where?: string) =>
  results.push({ level: "fail", check, detail, where });

// Pages allowed to skip <Seo /> (utility / non-indexable).
const SEO_OPTIONAL_PAGES = new Set([
  "Auth.tsx",
  "ResetPassword.tsx",
  "Admin.tsx",
  "AdminArticles.tsx",
  "AdminArticleEdit.tsx",
  "AdminContacts.tsx",
  "AdminDonations.tsx",
  "ContactThankYou.tsx",
  "DonateManage.tsx",
]);

// ----------------------------------------------------------------------
// index.html
// ----------------------------------------------------------------------
function checkIndexHtml() {
  const file = resolve(ROOT, "index.html");
  if (!existsSync(file)) {
    fail("index.html exists");
    return;
  }
  const html = readFileSync(file, "utf8");
  const where = "index.html";

  // <html lang>
  const htmlLang = html.match(/<html[^>]*\blang="([^"]+)"/i);
  htmlLang ? pass("<html lang>", where) : fail("<html lang>", "missing lang attribute", where);

  // viewport
  /<meta[^>]+name="viewport"/i.test(html)
    ? pass("viewport meta", where)
    : fail("viewport meta", "missing", where);

  // <title>
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  if (!titleMatch) {
    fail("<title>", "missing", where);
  } else {
    const t = titleMatch[1].trim();
    if (/^lovable( generated project)?$/i.test(t) || t === "")
      fail("<title>", `default/empty value: "${t}"`, where);
    else if (t.length < 10 || t.length > 65)
      warn("<title> length", `${t.length} chars (recommended 10–60)`, where);
    else pass("<title>", where);
  }

  // description
  const desc = html.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i);
  if (!desc) fail("<meta description>", "missing", where);
  else {
    const d = desc[1].trim();
    if (d.length < 50 || d.length > 165)
      warn("<meta description> length", `${d.length} chars (recommended 50–160)`, where);
    else pass("<meta description>", where);
  }

  // canonical — if the project has a per-page <Seo /> component, a static
  // canonical in index.html is optional (and even harmful when it pins every
  // sub-page to the root URL). Pass when either form is present.
  const hasDynamicSeo = existsSync(resolve(ROOT, "src/components/Seo.tsx"));
  if (/<link[^>]+rel="canonical"/i.test(html)) {
    pass("canonical link", where);
  } else if (hasDynamicSeo) {
    pass("canonical link (handled by Seo component)", where);
  } else {
    fail("canonical link", "missing", where);
  }

  // Open Graph
  const ogTags = ["og:title", "og:description", "og:type", "og:image", "og:site_name"];
  for (const tag of ogTags) {
    const re = new RegExp(`<meta[^>]+property="${tag}"[^>]+content="[^"]+"`, "i");
    re.test(html) ? pass(`OG ${tag}`, where) : fail(`OG ${tag}`, "missing", where);
  }

  // Twitter
  const twTags = ["twitter:card", "twitter:title", "twitter:description", "twitter:image"];
  for (const tag of twTags) {
    const re = new RegExp(`<meta[^>]+name="${tag}"[^>]+content="[^"]+"`, "i");
    re.test(html) ? pass(`Twitter ${tag}`, where) : warn(`Twitter ${tag}`, "missing", where);
  }

  // JSON-LD
  /<script[^>]+type="application\/ld\+json"/i.test(html)
    ? pass("JSON-LD structured data", where)
    : warn("JSON-LD structured data", "missing", where);

  // <noscript> in <head> may only contain metadata
  const head = html.match(/<head[\s\S]*?<\/head>/i)?.[0] ?? "";
  const badNoscript = head.match(/<noscript>[\s\S]*?<(img|iframe|script)[\s\S]*?<\/noscript>/i);
  badNoscript
    ? fail("<noscript> in <head>", "contains non-metadata element", where)
    : pass("<noscript> in <head> rules", where);
}

// ----------------------------------------------------------------------
// src/pages/**
// ----------------------------------------------------------------------
function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const s = statSync(p);
    if (s.isDirectory()) walk(p, out);
    else if (name.endsWith(".tsx")) out.push(p);
  }
  return out;
}

function checkPages() {
  const dir = resolve(ROOT, "src/pages");
  if (!existsSync(dir)) return;
  const files = walk(dir);

  for (const file of files) {
    const rel = relative(ROOT, file);
    const base = file.split("/").pop()!;
    const src = readFileSync(file, "utf8");
    const hasSeo = /<Seo\b/.test(src);

    if (!hasSeo) {
      if (SEO_OPTIONAL_PAGES.has(base)) pass(`<Seo /> usage`, rel);
      else warn(`<Seo /> usage`, "page renders without <Seo />", rel);
      continue;
    }

    // Extract first <Seo .../> block (covers self-closing or with children up to first />).
    const seoBlock = src.match(/<Seo\b[\s\S]*?\/>/);
    if (!seoBlock) {
      warn(`<Seo /> shape`, "could not statically parse <Seo /> block", rel);
      continue;
    }
    const block = seoBlock[0];

    const titleProp = block.match(/\btitle=\{?["'`]([^"'`]+)["'`]\}?/);
    const descProp = block.match(/\bdescription=\{?["'`]([^"'`]+)["'`]\}?/);

    if (!/\btitle=/.test(block)) fail(`<Seo title>`, "prop missing", rel);
    else if (titleProp && titleProp[1].length > 60)
      warn(`<Seo title> length`, `${titleProp[1].length} chars (>60)`, rel);
    else pass(`<Seo title>`, rel);

    if (!/\bdescription=/.test(block)) fail(`<Seo description>`, "prop missing", rel);
    else if (descProp && descProp[1].length > 160)
      warn(`<Seo description> length`, `${descProp[1].length} chars (>160)`, rel);
    else pass(`<Seo description>`, rel);
  }
}

// ----------------------------------------------------------------------
// public/sitemap.xml
// ----------------------------------------------------------------------
function checkSitemap() {
  const file = resolve(ROOT, "public/sitemap.xml");
  const where = "public/sitemap.xml";
  if (!existsSync(file)) {
    fail("sitemap.xml exists", "not found", where);
    return;
  }
  const xml = readFileSync(file, "utf8");
  if (!/<\?xml/.test(xml)) fail("sitemap.xml valid", "missing xml prolog", where);
  else if (!/<urlset[\s\S]*<\/urlset>/.test(xml))
    fail("sitemap.xml valid", "missing <urlset>", where);
  else pass("sitemap.xml valid", where);

  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (urls.length === 0) fail("sitemap.xml has urls", "0 <url> entries", where);
  else pass(`sitemap.xml has urls (${urls.length})`, where);

  const wrongHost = urls.filter((u) => !u.includes(CANONICAL_HOST));
  if (wrongHost.length > 0)
    warn(
      "sitemap.xml hosts",
      `${wrongHost.length} url(s) not on ${CANONICAL_HOST} (e.g. ${wrongHost[0]})`,
      where,
    );
  else pass("sitemap.xml hosts", where);
}

// ----------------------------------------------------------------------
// public/robots.txt
// ----------------------------------------------------------------------
function checkRobots() {
  const file = resolve(ROOT, "public/robots.txt");
  const where = "public/robots.txt";
  if (!existsSync(file)) {
    warn("robots.txt exists", "not found", where);
    return;
  }
  const txt = readFileSync(file, "utf8");
  /User-agent:/i.test(txt)
    ? pass("robots.txt has User-agent", where)
    : fail("robots.txt has User-agent", "missing", where);
  /Sitemap:/i.test(txt)
    ? pass("robots.txt has Sitemap", where)
    : warn("robots.txt has Sitemap", "missing Sitemap: directive", where);
}

// ----------------------------------------------------------------------
// run
// ----------------------------------------------------------------------
checkIndexHtml();
checkPages();
checkSitemap();
checkRobots();

const fails = results.filter((r) => r.level === "fail");
const warns = results.filter((r) => r.level === "warn");
const passes = results.filter((r) => r.level === "pass");

const ICON: Record<Level, string> = { pass: "✓", warn: "⚠", fail: "✗" };
const fmt = (r: Result) =>
  `  ${ICON[r.level]} ${r.check}${r.detail ? ` — ${r.detail}` : ""}${r.where ? `  (${r.where})` : ""}`;

console.log("\nSEO check");
console.log("─".repeat(40));
if (fails.length) {
  console.log(`\nFailures (${fails.length}):`);
  fails.forEach((r) => console.log(fmt(r)));
}
if (warns.length) {
  console.log(`\nWarnings (${warns.length}):`);
  warns.forEach((r) => console.log(fmt(r)));
}
console.log(
  `\nSummary: ${passes.length} passed, ${warns.length} warning(s), ${fails.length} failure(s)\n`,
);

if (process.argv.includes("--report")) {
  const { writeFileSync } = await import("fs");
  writeFileSync("/tmp/seo-report.json", JSON.stringify(results, null, 2));
  console.log("Wrote /tmp/seo-report.json");
}

if (fails.length > 0) {
  console.error("SEO check failed — fix the issues above before publishing.");
  process.exit(1);
}
