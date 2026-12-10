export const COMMENT_STATUS = "pending";
export function acceptableMatch(score: number, nextScore: number = 0) {
  return score >= 0.78 && score - nextScore >= 0.025;
}
export function mayManage(verified: boolean, allowed: boolean) {
  return verified && allowed;
}
export function publicAnswer(
  publish: boolean,
  question: string,
  answer: string,
) {
  return publish ? { question, answer, published: true } : null;
}

/** Empty answers are allowed only in private drafts. */
export function maySaveAnswer(published: boolean, answer: string) { return !published || answer.trim().length > 0; }

export function questionLanguage(text: string): "en" | "he" | "fr" {
  if (/\p{Script=Hebrew}/u.test(text)) return "he";
  if (/[àâçéèêëîïôùûüœ]|\b(comment|pourquoi|quelles?|quels?|est-ce|peut-on|dois-je)\b/i.test(text)) return "fr";
  return "en";
}
