/**
 * Estimate reading time in minutes from a text body.
 * Uses ~200 words/minute, supports Hebrew + English (splits on whitespace).
 * Strips common markdown noise (images, links, code fences) before counting.
 */
export const readingMinutes = (text: string | null | undefined): number => {
  if (!text) return 1;
  const cleaned = text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ") // markdown images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // markdown links → keep label
    .replace(/```[\s\S]*?```/g, " ") // code fences
    .replace(/[#>*_`~|\-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return 1;
  const words = cleaned.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
};

/** Compute reading minutes from a static article (body: string[]) or a CMS article (body: string). */
export const articleReadingMinutes = (
  source: { body: string | string[] } | null | undefined,
): number => {
  if (!source) return 1;
  const text = Array.isArray(source.body) ? source.body.join(" ") : source.body;
  return readingMinutes(text);
};
