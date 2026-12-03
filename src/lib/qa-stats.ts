export type QaSearchRow = { question: string; matched_id: string | null };

export const QA_TOPICS: { id: string; label: string; words: string[] }[] = [
  { id: "laws", label: "Seven Noahide Laws", words: ["noahide", "noahid", "seven law", "7 law", "commandment", "mitzv", "noah", "בני נח", "מצוות", "loi"] },
  { id: "moshiach", label: "Moshiach & Redemption", words: ["moshiach", "mashiach", "messiah", "redemption", "geula", "משיח", "גאולה", "messie"] },
  { id: "rebbe", label: "The Rebbe & Igrot Kodesh", words: ["rebbe", "lubavitch", "chabad", "igrot", "letter", "רבי", "אגרות"] },
  { id: "prayer", label: "Prayer & Faith", words: ["pray", "prayer", "god", "creator", "faith", "believe", "hashem", "להתפלל", "תפילה", "אמונה", "prière", "dieu"] },
  { id: "conversion", label: "Judaism & Conversion", words: ["convert", "conversion", "jew", "judaism", "torah", "shabbat", "גיור", "יהדות", "יהודי"] },
  { id: "life", label: "Daily Life & Ethics", words: ["eat", "food", "meat", "marri", "family", "work", "steal", "kill", "moral", "ethic", "חיים"] },
];

export function topicOf(question: string): string {
  const q = question.toLowerCase();
  return QA_TOPICS.find((t) => t.words.some((w) => q.includes(w)))?.id ?? "other";
}

export function qaStats(rows: QaSearchRow[]) {
  const groups: Record<string, { question: string; count: number; unanswered: number; topic: string }> = {};
  const topics: Record<string, { total: number; unanswered: number }> = {};
  for (const r of rows) {
    const key = r.question.trim().toLowerCase();
    if (!key) continue;
    const topic = topicOf(key);
    const g = (groups[key] ??= { question: r.question.trim(), count: 0, unanswered: 0, topic });
    const t = (topics[topic] ??= { total: 0, unanswered: 0 });
    g.count++;
    t.total++;
    if (!r.matched_id) {
      g.unanswered++;
      t.unanswered++;
    }
  }
  const total = Object.values(topics).reduce((s, t) => s + t.total, 0);
  const unanswered = Object.values(topics).reduce((s, t) => s + t.unanswered, 0);
  return {
    total,
    answered: total - unanswered,
    unanswered,
    questions: Object.values(groups).sort((a, b) => b.count - a.count),
    topics: Object.entries(topics)
      .map(([id, v]) => ({ id, label: QA_TOPICS.find((t) => t.id === id)?.label ?? "Other", ...v }))
      .sort((a, b) => b.total - a.total),
  };
}

/** Canonical public URL path for a published Q&A item. */
export const qaPath = (item: { id: string; slug?: string | null }) =>
  item.slug ? `/qa/${item.slug}` : `/qa?id=${item.id}`;

/** Three related questions: same topic only, excluding the current one. */
export function relatedQuestions<T extends { id: string; question: string }>(
  current: T,
  all: T[],
  topicOf: (q: string) => string,
  limit = 3,
): T[] {
  const topic = topicOf(current.question);
  return all.filter((a) => a.id !== current.id && topicOf(a.question) === topic).slice(0, limit);
}
