import { topicOf } from "./qa-stats";

/** English key terms and the main page each one points to. Longer phrases win over shorter ones. */
export const LINK_TERMS: { href: string; phrases: string[] }[] = [
  { href: "/the-rebbe", phrases: ["The Lubavitcher Rebbe", "Lubavitcher Rebbe", "The Rebbe"] },
  { href: "/seven-laws", phrases: ["Seven Noahide Laws", "7 Noahide Laws", "Seven Laws of Noah", "Noahide Laws", "Seven Laws"] },
  { href: "/moshiach", phrases: ["Era of Moshiach", "Messianic Era", "Moshiach", "Mashiach", "Messiah"] },
  { href: "/igrot-kodesh", phrases: ["Igrot Kodesh", "Igros Kodesh"] },
  { href: "/770", phrases: ["770 Eastern Parkway", "770"] },
  { href: "/join", phrases: ["Noahide community"] },
];

export type LinkContext = { path: string; used: Set<string>; enabled: boolean };
export type LinkSegment = string | { text: string; href: string };

/** One context per rendered page: it remembers which destinations were already linked. */
export const linkContext = (path: string, enabled = true): LinkContext => ({
  path: path.replace(/\/+$/, "") || "/",
  used: new Set(),
  enabled,
});

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const PHRASES = LINK_TERMS.flatMap((t) => t.phrases.map((p) => ({ p: p.toLowerCase(), href: t.href }))).sort(
  (a, b) => b.p.length - a.p.length,
);
const TERM_RE = new RegExp(
  `(?<![\\p{L}\\p{N}])(${PHRASES.map((x) => escapeRe(x.p)).join("|")})(?![\\p{L}\\p{N}])`,
  "giu",
);

/**
 * Splits text into plain pieces and links. Each destination is linked once per page
 * (first mention only) and a page never links to itself.
 */
export function linkSegments(text: string, ctx: LinkContext): LinkSegment[] {
  if (!ctx.enabled || !text) return [text];
  const out: LinkSegment[] = [];
  let last = 0;
  for (const m of text.matchAll(TERM_RE)) {
    const href = PHRASES.find((x) => x.p === m[0].toLowerCase())!.href;
    if (href === ctx.path || ctx.used.has(href)) continue;
    ctx.used.add(href);
    if (m.index! > last) out.push(text.slice(last, m.index));
    out.push({ text: m[0], href });
    last = m.index! + m[0].length;
  }
  if (last < text.length || !out.length) out.push(text.slice(last));
  return out;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Same linking as the page, as escaped HTML for the static files search engines read. */
export const linkHtml = (text: string, ctx: LinkContext) =>
  linkSegments(text, ctx)
    .map((s) => (typeof s === "string" ? escapeHtml(s) : `<a href="${s.href}">${escapeHtml(s.text)}</a>`))
    .join("");

export type DeepenLink = { href: string; title: string; kind: "guide" | "article" };
type ArticleLike = { href: string; title: string; excerpt?: string | null; category?: string | null };
type QuestionLike = { id: string; question: string; answer?: string | null };

const HUBS: Record<string, { href: string; title: string }> = {
  laws: { href: "/seven-laws", title: "The Seven Noahide Laws" },
  life: { href: "/seven-laws", title: "The Seven Noahide Laws" },
  prayer: { href: "/seven-laws", title: "The Seven Noahide Laws" },
  conversion: { href: "/seven-laws", title: "The Seven Noahide Laws" },
  moshiach: { href: "/moshiach", title: "Moshiach & Redemption" },
  rebbe: { href: "/the-rebbe", title: "The Rebbe" },
};

const STOP = new Set(
  "about after also been being does from have into just more most must only other over same should some such than that their them then there these they this those what when where which while will with would your".split(" "),
);
const words = (s: string) =>
  new Set((s.toLowerCase().match(/[a-z][a-z'’-]{3,}/g) ?? []).map((w) => w.replace(/['’]s$/, "")).filter((w) => !STOP.has(w)));
const overlap = (a: Set<string>, b: Set<string>) => {
  let n = 0;
  for (const w of a) if (b.has(w)) n++;
  return n;
};

/** Topic of an article, in the same vocabulary as Q&A topics. */
export const articleTopic = (a: { title: string; category?: string | null }) => {
  const byCategory = topicOf(a.category ?? "");
  return byCategory !== "other" ? byCategory : topicOf(a.title);
};

/** "Deepen your understanding" links for a question: the topic guide plus up to two matching articles. */
export function deepenLinks(q: { question: string; answer?: string | null }, articles: ArticleLike[], limit = 2): DeepenLink[] {
  const topic = topicOf(q.question);
  const text = words(`${q.question} ${q.answer ?? ""}`);
  const scored = articles
    .map((a) => {
      const shared = overlap(text, words(`${a.title} ${a.excerpt ?? ""}`));
      const sameTopic = topic !== "other" && (topicOf(a.category ?? "") === topic || topicOf(a.title) === topic);
      // Same topic is enough; an article from another topic needs clearly shared wording.
      return { a, score: sameTopic ? shared + 3 : shared >= (topic === "other" ? 2 : 3) ? shared : 0 };
    })
    .filter((x) => x.score > 0)
    .sort((x, y) => y.score - x.score || x.a.href.localeCompare(y.a.href))
    .slice(0, limit)
    .map(({ a }) => ({ href: a.href, title: a.title, kind: "article" as const }));
  const hub = HUBS[topic];
  return [...(hub ? [{ ...hub, kind: "guide" as const }] : []), ...scored];
}

/** Questions to show under an article: same topic only, closest wording first. */
export function articleQuestions<T extends QuestionLike>(
  article: { title: string; category?: string | null; excerpt?: string | null },
  questions: T[],
  limit = 3,
): T[] {
  const topic = articleTopic(article);
  if (topic === "other") return [];
  const text = words(`${article.title} ${article.excerpt ?? ""}`);
  return questions
    .filter((q) => topicOf(q.question) === topic)
    .map((q, i) => ({ q, i, score: overlap(text, words(q.question)) }))
    .sort((x, y) => y.score - x.score || x.i - y.i)
    .slice(0, limit)
    .map((x) => x.q);
}
