import { describe, it, expect } from "vitest";
import { qaStats, topicOf } from "@/lib/qa-stats";

describe("qa stats", () => {
  it("counts answered vs unanswered searches and groups repeats", () => {
    const s = qaStats([
      { question: "Who is Moshiach?", matched_id: "a" },
      { question: "who is moshiach? ", matched_id: null },
      { question: "Can I pray?", matched_id: null },
    ]);
    expect(s.total).toBe(3);
    expect(s.answered).toBe(1);
    expect(s.unanswered).toBe(2);
    expect(s.questions[0]).toMatchObject({ count: 2, unanswered: 1 });
  });
  it("assigns topics", () => {
    expect(topicOf("What are the seven Noahide laws?")).toBe("laws");
    expect(topicOf("random words")).toBe("other");
  });
});
