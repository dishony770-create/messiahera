import { describe, expect, it } from "vitest";
import { qaPath, relatedQuestions, topicOf } from "@/lib/qa-stats";

describe("Q&A item pages", () => {
  it("links each question to its own /qa/[slug] page", () => {
    expect(qaPath({ id: "1", slug: "what-are-the-seven-noahide-laws" })).toBe("/qa/what-are-the-seven-noahide-laws");
  });

  it("shows up to 3 related questions from the same topic only", () => {
    const all = [
      { id: "a", question: "What are the Seven Noahide Laws?" },
      { id: "b", question: "How do I keep the Noahide Laws daily?" },
      { id: "c", question: "Who wrote the Noahide commandments?" },
      { id: "d", question: "Is Noah's covenant for everyone?" },
      { id: "e", question: "Where is the Noahide code taught?" },
      { id: "m", question: "What is the Messiah?" },
    ];
    const related = relatedQuestions(all[0], all, topicOf);
    expect(related.map((r) => r.id)).toEqual(["b", "c", "d"]);
    expect(related.every((r) => topicOf(r.question) === topicOf(all[0].question))).toBe(true);
  });
});
