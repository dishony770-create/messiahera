import { describe, expect, it } from "vitest";
import { getLawProgress, toggleLaw } from "@/lib/seven-laws-progress";

describe("seven-law course progress", () => {
  it("starts at law one with no completed lessons", () => {
    expect(getLawProgress(Array(7).fill(false))).toEqual({ count: 0, next: 0, percent: 0, allDone: false });
  });
  it("marking complete advances to the first incomplete lesson", () => {
    expect(getLawProgress(toggleLaw(Array(7).fill(false), 0))).toEqual({ count: 1, next: 1, percent: 14, allDone: false });
    expect(getLawProgress([true, false, true, false, false, false, false]).next).toBe(1);
  });
  it("undo restores the lesson without changing other completion states", () => {
    expect(toggleLaw([true, true, false, false, false, false, false], 0)).toEqual([false, true, false, false, false, false, false]);
  });
  it("all seven complete switches to the community destination state", () => {
    expect(getLawProgress(Array(7).fill(true))).toEqual({ count: 7, next: -1, percent: 100, allDone: true });
  });
});