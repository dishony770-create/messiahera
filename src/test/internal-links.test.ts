import { describe, it, expect } from "vitest";
import { articleQuestions, deepenLinks, linkContext, linkHtml, linkSegments } from "@/lib/internal-links";

const links = (text: string, path = "/articles/x") =>
  linkSegments(text, linkContext(path)).filter((s) => typeof s !== "string");

describe("automatic key-term links", () => {
  it("links only the first mention of a term on a page", () => {
    const ctx = linkContext("/articles/x");
    const first = linkSegments("The Rebbe taught this. The Rebbe repeated it.", ctx);
    expect(first.filter((s) => typeof s !== "string")).toEqual([{ text: "The Rebbe", href: "/the-rebbe" }]);
    expect(linkSegments("Later the Rebbe wrote again.", ctx)).toEqual(["Later the Rebbe wrote again."]);
  });
  it("never links a page to itself", () => {
    expect(links("The Rebbe spoke about Moshiach.", "/the-rebbe")).toEqual([{ text: "Moshiach", href: "/moshiach" }]);
  });
  it("prefers the longest phrase and matches whole words only", () => {
    expect(links("Keep the Seven Noahide Laws.")).toEqual([{ text: "Seven Noahide Laws", href: "/seven-laws" }]);
    expect(links("In 5770 the Moshiachs gathered.")).toEqual([]);
  });
  it("keeps the text unchanged and does nothing when turned off", () => {
    const text = "Write to the Rebbe through Igrot Kodesh at 770.";
    const joined = linkSegments(text, linkContext("/qa/a")).map((s) => (typeof s === "string" ? s : s.text)).join("");
    expect(joined).toBe(text);
    expect(linkSegments(text, linkContext("/qa/a", false))).toEqual([text]);
  });
  it("escapes text in the static HTML", () => {
    expect(linkHtml("<b> & Moshiach", linkContext("/qa/a"))).toBe('&lt;b&gt; &amp; <a href="/moshiach">Moshiach</a>');
  });
});

describe("links between questions and articles", () => {
  const articles = [
    { href: "/articles/a", title: "Science and the Coming of Messiah", excerpt: "", category: "Redemption & Messiah" },
    { href: "/articles/b", title: "The Source of Happiness", excerpt: "", category: "7 Noahide Laws" },
    { href: "/articles/c", title: "The Miracles Continue", excerpt: "", category: "Library" },
  ];
  it("offers the topic guide and same-topic articles for a question", () => {
    expect(deepenLinks({ question: "When will Moshiach come?", answer: "" }, articles)).toEqual([
      { href: "/moshiach", title: "Moshiach & Redemption", kind: "guide" },
      { href: "/articles/a", title: "Science and the Coming of Messiah", kind: "article" },
    ]);
  });
  it("offers nothing for a question with no matching topic or article", () => {
    expect(deepenLinks({ question: "Hello there?", answer: "" }, articles)).toEqual([]);
  });
  it("shows only same-topic questions under an article, at most three", () => {
    const qs = [
      { id: "1", question: "Who is Moshiach?" },
      { id: "2", question: "What are the Noahide laws?" },
      { id: "3", question: "When is the redemption?" },
      { id: "4", question: "Is the Messiah a man?" },
      { id: "5", question: "What is geula?" },
    ];
    const got = articleQuestions(articles[0], qs);
    expect(got).toHaveLength(3);
    expect(got.map((q) => q.id)).not.toContain("2");
    expect(articleQuestions(articles[2], qs)).toEqual([]);
  });
});
