/**
 * Derive a short, human-friendly reference code from a submission UUID.
 * Stable, deterministic, no PII — safe to display publicly to the submitter
 * and to share with support.
 *
 * Example: "550e8400-e29b-41d4-a716-446655440000" -> "MSG-550E8400"
 */
export const submissionRef = (id: string | null | undefined): string => {
  if (!id || typeof id !== "string") return "MSG-UNKNOWN";
  const cleaned = id.replace(/[^a-fA-F0-9]/g, "").toUpperCase();
  if (cleaned.length < 8) return "MSG-UNKNOWN";
  return `MSG-${cleaned.slice(0, 8)}`;
};
