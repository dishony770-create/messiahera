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
