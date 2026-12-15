/**
 * Post-build SEO pre-rendering + Static Site Generation.
 *
 * Two jobs:
 * 1. Rewrite per-route <head> meta (title, description, canonical, og:*, twitter:*).
 * 2. Render each public route's React tree to HTML using the SSR bundle
 *    (dist/server/entry-server.js) and inject it into <div id="root">…</div>.
 *    Crawlers and no-JS visitors then see the real page content instead of an
 *    empty root. The client still mounts via createRoot, so React cleanly
 *    replaces the SSR HTML on first paint — no hydration mismatch risk.
 *
 * Per-route SSR failures fall back to the empty-root behavior (current
 * default) so a single broken page never breaks the build.
 */

// --- jsdom globals MUST be installed BEFORE importing the SSR bundle ---
// The Supabase client references `localStorage` at module load time, and
// several components touch `window` / `document`. We give them a real DOM
// to render against.
import { brandedTitle, plainIntro, socialImage, type TitleMetadata } from "../src/lib/seo-titles";
import { JSDOM } from "jsdom";
const jsdom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "https://messiahera.com/",
  pretendToBeVisual: true,
});
const g = globalThis as any;
g.window = jsdom.window;
g.document = jsdom.window.document;
try { g.navigator = jsdom.window.navigator; } catch { /* navigator is a read-only getter on newer Node — fine, jsdom's stays available via window */ }
g.localStorage = jsdom.window.localStorage;
g.sessionStorage = jsdom.window.sessionStorage;
g.location = jsdom.window.location;
g.HTMLElement = jsdom.window.HTMLElement;
g.Element = jsdom.window.Element;
g.Node = jsdom.window.Node;
g.getComputedStyle = jsdom.window.getComputedStyle.bind(jsdom.window);
if (!g.matchMedia) g.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false });
g.requestAnimationFrame = (cb: any) => setTimeout(cb, 0);
g.cancelAnimationFrame = (id: any) => clearTimeout(id);
g.IntersectionObserver = class { observe(){} unobserve(){} disconnect(){} };
g.ResizeObserver = class { observe(){} unobserve(){} disconnect(){} };

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "fs";
import { resolve, dirname, sep } from "path";
import { pathToFileURL } from "url";

const BASE_URL = "https://messiahera.com";
const SITE_NAME = "MESSIAHERA";
const DIST = resolve(process.env.SEO_DIST_DIR || "dist");

const SUPABASE_URL =
  process.env.VITE_SUPABASE_URL ?? "https://yeuwdmtqzxvporrlcxnu.supabase.co";
const SUPABASE_ANON_KEY =
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlldXdkbXRxenh2cG9ycmxjeG51Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg1MjQyODYsImV4cCI6MjA5NDEwMDI4Nn0.zYFLzIBXgxy41U-OSbVf6ZxmH4WyrpMLfBhc5J3AuYg";

type PageMeta = {
  image?: string;
  path: string;
  title: string;
  description: string;
  /** Pre-built body HTML for data-driven pages the SSR bundle can't fetch. */
  body?: string;
  /** Static HTML appended after the rendered body (data the SSR bundle can't fetch). */
  extra?: string;
  /** Page-specific JSON-LD objects injected into the static <head>. */
  jsonLd?: object[];
};

const crumbs = (items: [string, string][]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({
    "@type": "ListItem", position: i + 1, name, item: `${BASE_URL}${path}`,
  })),
});
// Escape "<" so JSON content can never close the script tag.
const ldTag = (o: object) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;

// Mirrors the <Seo /> calls in each src/pages/*.tsx file. Keep in sync
// when a page's title/description changes.
const staticPages: PageMeta[] = [
  {
    path: "/qa",
    title: "Ask the Rabbi — Noahide Questions & Answers",
    description: "Find answers about the Noahide Laws, Moshiach and faith. Explore the Q&A library, join the discussion or send your question to the site rabbi.",
  },
  {
    path: "/",
    title: "The King Is Ready. Is The World Ready?",
    description:
      "Era of Redemption: a dignified guide to Messiah, the Rebbe King Messiah, and the Seven Noahide Laws given to all humanity.",
  },
  {
    path: "/the-rebbe",
    title: "The Rebbe — King Messiah",
    description:
      "The life, vision, and global leadership of the Lubavitcher Rebbe, Rabbi Menachem M. Schneerson — the leader of our generation and his call for the Redemption.",
  },
  {
    path: "/moshiach",
    title: "Moshiach — The Era of Redemption",
    description:
      "Who is Moshiach? What is the Redemption? The Rebbe's teachings on the imminent unfolding of the Messianic Era.",
  },
  {
    path: "/770",
    title: "770 — The Master's House",
    description:
      "770 Eastern Parkway, Brooklyn: the spiritual center of the Lubavitcher Rebbe King Messiah and the place from which the Third Temple will debut.",
  },
  {
    path: "/igrot-kodesh",
    title: "Igrot Kodesh — Write to The Rebbe King Messiah | Era of Redemption",
    description:
      "Discover Igrot Kodesh, the holy letters of The Rebbe King Messiah. Learn how to write and receive an answer through this living spiritual practice.",
  },
  {
    path: "/seven-laws",
    title: "The Seven Noahide Laws — A Course in Seven Lessons",
    description:
      "An interactive course on the Seven Noahide Laws — the moral foundation given by G-d to all humanity. Study, complete, and progress.",
  },
  {
    path: "/seven-laws/expanded",
    title: "The Seven Noahide Laws — Expanded Study",
    description:
      "In-depth study of the Seven Noahide Laws — the divine code given to all humanity for a moral and peaceful world.",
  },
  {
    path: "/articles",
    title: "Articles — Read & Reflect",
    description:
      "Essays, stories, and weekly inspiration on the Era of Redemption, the Rebbe King Messiah, and the Seven Noahide Laws.",
  },
  {
    path: "/about",
    title: "About Us — A Vision for a Perfected World",
    description:
      "Sharing the universal message of the Redemption and the Seven Noahide Laws with every person on Earth, inspired by the Lubavitcher Rebbe.",
  },
  {
    path: "/contact",
    title: "Contact Us — Get in Touch",
    description:
      "Reach out with questions, feedback, or to share your story. We'd love to hear from you on the journey toward the Era of Redemption.",
  },
  {
    path: "/community/join",
    title: "Join the Bnei Noach Community",
    description:
      "Sign the Seven Noahide Commandments declaration, add your digital signature, and receive an official Bnei Noach membership certificate by email.",
  },
  {
    path: "/join",
    title: "Discover Your Place in God's Plan",
    description:
      "Join the global Bnei Noach community. Live the Seven Universal Laws given to all humanity. Free membership, official certificate by email.",
  },
];

// Mirrors src/data/noahideExpanded.ts (titles + subtitles).
const noahideLessons: { slug: string; num: string; title: string; subtitle: string }[] = [
  { slug: "belief-in-god", num: "1", title: "Belief in G-d", subtitle: "Do Not Worship Idols" },
  { slug: "respect-god", num: "2", title: "Respect G-d and Praise Him", subtitle: "Do Not Blaspheme His Name" },
  { slug: "respect-life", num: "3", title: "Respect Life", subtitle: "Do Not Murder" },
  { slug: "respect-property", num: "4", title: "Respect Property", subtitle: "Do Not Steal" },
  { slug: "respect-family", num: "5", title: "Respect the Family", subtitle: "No Forbidden Relations" },
  { slug: "respect-creatures", num: "6", title: "Respect All Creatures", subtitle: "Do Not Eat a Limb from a Living Animal" },
  { slug: "judicial-system", num: "7", title: "Pursue Justice", subtitle: "Establish a Judicial System" },
];

// Static articles (src/data/articles.tsx) — id + title + short excerpt.
// Hand-maintained to avoid Node trying to import .tsx with image deps.
const staticArticles: { id: string; title: string; excerpt: string }[] = [
  {
    id: "temple-in-exile",
    title: "Temple in Exile — The Master's House and the Third Temple",
    excerpt:
      "A written discourse from the Lubavitcher Rebbe, King Messiah on the unique significance of 770 Eastern Parkway.",
  },
  {
    id: "does-science-contradict-the-torah",
    title: "Does Science Contradict the Torah?",
    excerpt:
      "Why the apparent conflicts between Torah and science dissolve under closer examination — and what the Rebbe taught about their true relationship.",
  },
  {
    id: "science-and-moshiach",
    title: "Science and Moshiach",
    excerpt:
      "How the breathtaking advances of modern science are themselves a sign of the imminent Redemption.",
  },
  {
    id: "source-of-happiness",
    title: "The Source of Happiness",
    excerpt:
      "Where real, lasting happiness comes from — and why it has nothing to do with what we own.",
  },
  {
    id: "belief-one-name-one",
    title: "Belief Is One, Name Is One",
    excerpt:
      "On the unity of G-d at the heart of the Seven Noahide Laws and every authentic spiritual tradition.",
  },
  {
    id: "our-evolving-universe",
    title: "Our Evolving Universe",
    excerpt:
      "Creation as a continuous, unfolding act — and how that reshapes our understanding of science and faith.",
  },
];

async function fetchCmsArticles(): Promise<
  ({ slug: string; title: string; excerpt: string | null; category?: string | null; image_url?: string; body?: string } & TitleMetadata)[]
> {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/cms_articles?select=slug,title,excerpt,category,body,image_url,seo_title,short_title,meta_description,og_image&status=eq.published`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
      },
    );
    if (!res.ok) {
      console.warn(`prerender-seo: CMS fetch failed (${res.status}); skipping CMS articles.`);
      return [];
    }
    return await res.json();
  } catch (e) {
    console.warn("prerender-seo: CMS fetch error; skipping CMS articles.", e);
    return [];
  }
}

type QaRow = { slug: string; question: string; answer: string } & TitleMetadata;

async function fetchQaItems(): Promise<QaRow[]> {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/qa_items?select=slug,question,answer,seo_title,short_title,meta_description,og_image&published=eq.true&slug=not.is.null&order=created_at.desc`,
      { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` } },
    );
    if (!res.ok) {
      console.warn(`prerender-seo: Q&A fetch failed (${res.status}); skipping Q&A pages.`);
      return [];
    }
    return await res.json();
  } catch (e) {
    console.warn("prerender-seo: Q&A fetch error; skipping Q&A pages.", e);
    return [];
  }
}

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const truncate = (s: string, max: number) =>
  s.length > max ? s.slice(0, max - 1).trimEnd() + "…" : s;

function rewriteHtml(template: string, meta: PageMeta): string {
  const fullTitle = brandedTitle(meta.title);
  const desc = meta.description;
  const url = `${BASE_URL}${meta.path}`;
  const tEsc = escapeHtml(fullTitle);
  const dEsc = escapeHtml(desc);
  const uEsc = escapeHtml(url);

  let html = template;

  // <title>
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${tEsc}</title>`);

  // <meta name="description">
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${dEsc}">`,
  );

  // og:title / og:description / og:url — replace existing or inject after og:type
  const setOrInjectMeta = (
    selectorRegex: RegExp,
    injectAfterRegex: RegExp,
    newTag: string,
  ) => {
    if (selectorRegex.test(html)) {
      html = html.replace(selectorRegex, newTag);
    } else {
      html = html.replace(injectAfterRegex, (m) => `${m}\n    ${newTag}`);
    }
  };

  setOrInjectMeta(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
    /<meta\s+property="og:type"[^>]*>/,
    `<meta property="og:title" content="${tEsc}">`,
  );
  setOrInjectMeta(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
    /<meta\s+property="og:title"[^>]*>/,
    `<meta property="og:description" content="${dEsc}">`,
  );
  setOrInjectMeta(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
    /<meta\s+property="og:type"[^>]*>/,
    `<meta property="og:url" content="${uEsc}">`,
  );

  setOrInjectMeta(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
    /<meta\s+name="twitter:card"[^>]*>/,
    `<meta name="twitter:title" content="${tEsc}">`,
  );
  setOrInjectMeta(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
    /<meta\s+name="twitter:title"[^>]*>/,
    `<meta name="twitter:description" content="${dEsc}">`,
  );

  const image = socialImage(meta.image);
  if (image) {
    setOrInjectMeta(/<meta\s+property="og:image"[^>]*>/, /<meta\s+property="og:type"[^>]*>/, `<meta property="og:image" content="${escapeHtml(image)}">`);
    setOrInjectMeta(/<meta\s+name="twitter:image"[^>]*>/, /<meta\s+name="twitter:card"[^>]*>/, `<meta name="twitter:image" content="${escapeHtml(image)}">`);
  }

  // <link rel="canonical"> — replace if present, otherwise inject after <title>
  const canonicalTag = `<link rel="canonical" href="${uEsc}" />`;
  if (/<link\s+rel="canonical"[^>]*>/.test(html)) {
    html = html.replace(/<link\s+rel="canonical"[^>]*>/, canonicalTag);
  } else {
    html = html.replace(/<\/title>/, `</title>\n    ${canonicalTag}`);
  }

  if (meta.jsonLd?.length) {
    html = html.replace(/<\/head>/, `${meta.jsonLd.map(ldTag).join("\n")}\n</head>`);
  }

  return html;
}

function writeRouteHtml(path: string, html: string) {
  // "/" → dist/index.html (already exists, we overwrite with rewritten version)
  // "/the-rebbe" → dist/the-rebbe/index.html
  // "/seven-laws/expanded" → dist/seven-laws/expanded/index.html
  const cleanPath = path === "/" ? "" : path.replace(/^\//, "");
  const target = cleanPath
    ? resolve(DIST, cleanPath, "index.html")
    : resolve(DIST, "index.html");
  if (target !== resolve(DIST, "index.html") && !target.startsWith(DIST + sep)) {
    console.warn(`[prerender] skipped unsafe path: ${path}`);
    return;
  }
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, html);
}

async function main() {
  if (!existsSync(DIST)) {
    console.error("prerender-seo: dist/ does not exist — run `vite build` first.");
    process.exit(1);
  }
  const templatePath = resolve(DIST, "index.html");
  if (!existsSync(templatePath)) {
    console.error("prerender-seo: dist/index.html missing — build output is incomplete.");
    process.exit(1);
  }
  const template = readFileSync(templatePath, "utf8");

  const pages: PageMeta[] = [...staticPages];

  // Noahide lesson pages
  for (const lesson of noahideLessons) {
    pages.push({
      path: `/seven-laws/${lesson.slug}`,
      title: `Lesson ${lesson.num}: ${lesson.title} — The Seven Noahide Laws Course`,
      description: `${lesson.title} — ${lesson.subtitle}. Study this lesson in the interactive Seven Noahide Laws course.`,
    });
  }

  const cms = await fetchCmsArticles();
  const cmsIds = new Set(cms.map(a=>a.slug));
  // Static articles
  for (const a of staticArticles) {
    if (cmsIds.has(a.id)) continue;
    pages.push({
      path: `/articles/${a.id}`,
      title: a.title,
      description: a.excerpt,
      jsonLd: [crumbs([["Home", "/"], ["Articles", "/articles"], [a.title, `/articles/${a.id}`]])],
    });
  }

  // CMS articles
  for (const a of cms) {
    if (!a.slug) continue;
    pages.push({
      path: `/articles/${a.slug}`,
      title: a.seo_title?.trim() || a.title || a.slug,
      image: a.og_image || a.image_url,
      description: a.meta_description?.trim() || plainIntro(a.excerpt || a.body || "").slice(0,150),
      jsonLd: [crumbs([["Home", "/"], ["Articles", "/articles"], [a.short_title?.trim() || a.title || a.slug, `/articles/${a.slug}`]])],
    });
  }

  // Q&A: list page + one page per question, with static crawlable bodies.
  const { QA_TOPICS, topicOf, relatedQuestions } = await import("../src/lib/qa-stats");
    const qa = await fetchQaItems();
  const label = (t: string) => QA_TOPICS.find((x) => x.id === t)?.label ?? "Other";
  const qaLink = (r: QaRow) => `<li><a href="/qa/${escapeHtml(r.slug)}">${escapeHtml(r.short_title?.trim() || r.question)}</a></li>`;
  const qaList = pages.find((p) => p.path === "/qa");
  if (qaList && qa.length) {
    qaList.body = `<main lang="en"><h1>Ask. Learn. Connect.</h1><p>${escapeHtml(qaList.description)}</p><h2>Questions</h2><ul>${qa.map(qaLink).join("")}</ul></main>`;
  }
  const withId = qa.map((r) => ({ ...r, id: r.slug }));
  // Internal links: key terms inside answers, guides/articles under each answer, questions under each article.
  const { linkContext, linkHtml, deepenLinks, articleQuestions } = await import("../src/lib/internal-links");
  const linkable = [
    ...cms.filter((a) => a.slug).map((a) => ({ href: `/articles/${a.slug}`, title: a.short_title?.trim() || a.title || a.slug, excerpt: a.excerpt, category: a.category })),
    ...staticArticles.filter((a) => !cmsIds.has(a.id)).map((a) => ({ href: `/articles/${a.id}`, title: a.title, excerpt: a.excerpt, category: null })),
  ];
  for (const a of linkable) {
    const page = pages.find((p) => p.path === a.href);
    const asked = articleQuestions(a, withId);
    if (page && asked.length) page.extra = `<aside><h2>Questions on this topic</h2><ul>${asked.map(qaLink).join("")}</ul></aside>`;
  }
  for (const r of withId) {
    const topic = topicOf(r.question);
    const related = relatedQuestions(r, withId, topicOf);
    const deepen = deepenLinks(r, linkable);
    const short = r.answer.replace(/\s+/g, " ").trim();
    pages.push({
      path: `/qa/${r.slug}`,
      title: r.seo_title?.trim() || r.question,
      image: r.og_image || undefined,
      description: r.meta_description?.trim() || short.slice(0,150),
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [{ "@type": "Question", name: r.question, acceptedAnswer: { "@type": "Answer", text: r.answer } }],
        },
        crumbs([["Home", "/"], ["Q&A", "/qa"], [label(topic), `/qa?topic=${topic}`], [r.short_title?.trim() || r.question, `/qa/${r.slug}`]]),
      ],
      body:
        `<main lang="en"><nav aria-label="Breadcrumb"><ol>` +
        `<li><a href="/">Home</a></li><li><a href="/qa">Q&amp;A</a></li>` +
        `<li><a href="/qa?topic=${topic}">${escapeHtml(label(topic))}</a></li>` +
        `<li aria-current="page">${escapeHtml(r.short_title?.trim() || r.question)}</li></ol></nav>` +
        `<article><h1>${escapeHtml(r.question)}</h1><div>${linkHtml(r.answer, linkContext(`/qa/${r.slug}`)).replace(/\n/g, "<br>")}</div></article>` +
        (deepen.length ? `<h2>Deepen your understanding</h2><ul>${deepen.map((d) => `<li><a href="${escapeHtml(d.href)}">${escapeHtml(d.title)}</a></li>`).join("")}</ul>` : "") +
        `<h2>Discussion</h2>` +
        (related.length ? `<h2>More questions</h2><ul>${related.map(qaLink).join("")}</ul>` : "") +
        `</main>`,
    });
  }

  const overridesResponse = await fetch(`${SUPABASE_URL}/rest/v1/pages_seo?select=*&lang=eq.en`, {headers:{apikey:SUPABASE_ANON_KEY,Authorization:`Bearer ${SUPABASE_ANON_KEY}`}});
  if (!overridesResponse.ok) throw new Error("Could not load saved page SEO; refusing stale metadata output.");
  const overrides = await overridesResponse.json() as ({path:string} & TitleMetadata)[];
  for (const page of pages) {
    const override = overrides.find(r=>r.path===page.path);
    if (override?.seo_title?.trim()) page.title=override.seo_title.trim();
    if (override?.meta_description?.trim()) page.description=override.meta_description.trim();
    if (override?.og_image?.trim()) page.image=override.og_image.trim();
  }

  // Try to load the SSR bundle so we can render real HTML into <div id="root">.
  // If it's missing or fails to load, we fall back to meta-only rewriting.
  type SSR = { render: (url: string) => Promise<{ html: string }> };
  let ssr: SSR | null = null;
  const ssrEntry = resolve(DIST, "server/entry-server.js");
  if (existsSync(ssrEntry)) {
    try {
      ssr = (await import(pathToFileURL(ssrEntry).href)) as SSR;
      console.log("prerender-seo: SSR bundle loaded — body content will be pre-rendered.");
    } catch (e) {
      console.warn("prerender-seo: failed to load SSR bundle; meta-only fallback.", e);
      ssr = null;
    }
  } else {
    console.warn(`prerender-seo: SSR bundle not found at ${ssrEntry}; meta-only fallback.`);
  }

  const injectBody = (html: string, body: string): string => {
    // Replace the empty root div with our rendered HTML. Vite emits exactly:
    // <div id="root"></div>
    return html.replace(
      /<div id="root"><\/div>/,
      `<div id="root">${body}</div>`,
    );
  };

  // De-duplicate by path (root may end up listed twice if anything overlaps)
  const seen = new Set<string>();
  let written = 0;
  let ssrOk = 0;
  let ssrFail = 0;
  for (const page of pages) {
    if (seen.has(page.path)) continue;
    seen.add(page.path);
    let html = rewriteHtml(template, page);
    if (page.body) {
      html = injectBody(html, page.body + (page.extra ?? ""));
    } else if (ssr) {
      try {
        const { html: body } = await ssr.render(page.path);
        if (body && body.length > 0) {
          html = injectBody(html, body + (page.extra ?? ""));
          ssrOk++;
        }
      } catch (e) {
        ssrFail++;
        const msg = e instanceof Error ? e.message : String(e);
        console.warn(`prerender-seo: SSR failed for ${page.path} — ${msg}`);
      }
    }
    writeRouteHtml(page.path, html);
    written++;
  }

  console.log(
    `prerender-seo: wrote ${written} HTML files into dist/ (SSR ok: ${ssrOk}, SSR failed: ${ssrFail})`,
  );
}

main()
  .then(() => {
    jsdom.window.close();
    process.exit(0);
  })
  .catch((err) => {
    jsdom.window.close();
    console.error(err);
    process.exit(1);
  });
