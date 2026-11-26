import { describe, expect, it } from "vitest";
import {
  COMMENT_STATUS,
  acceptableMatch,
  mayManage,
  publicAnswer,
} from "../../supabase/functions/qa-service/rules";
describe("Q&A rules", () => {
  it("requires administrator approval before comments publish", () => {
    expect(COMMENT_STATUS).toBe("pending");
  });
  it("falls back to the rabbi for insufficient semantic relevance", () => {
    expect(acceptableMatch(0.4, 0.2)).toBe(false);
    expect(acceptableMatch(0.9, 0.7)).toBe(true);
  });
  it("does not choose an ambiguous answer", () => {
    expect(acceptableMatch(0.85, 0.84)).toBe(false);
  });
  it("restricts management to verified authorized accounts", () => {
    expect(mayManage(true, false)).toBe(false);
    expect(mayManage(false, true)).toBe(false);
    expect(mayManage(true, true)).toBe(true);
  });
  it("keeps private rabbi answers out of the public library", () => {
    expect(
      publicAnswer(false, "My private question", "Private answer"),
    ).toBeNull();
    expect(publicAnswer(true, "Public question", "Public answer")).toEqual({
      question: "Public question",
      answer: "Public answer",
      published: true,
    });
  });
});
