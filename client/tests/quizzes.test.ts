import { describe, expect, it } from "vitest";
import { quizById, quizzes } from "../src/data/quizzes";

describe("quizzes", () => {
  it("have unique ids and at least 8 questions each", () => {
    expect(new Set(quizzes.map((q) => q.id)).size).toBe(quizzes.length);
    for (const quiz of quizzes) expect(quiz.questions.length, quiz.id).toBeGreaterThanOrEqual(8);
  });

  it("have four distinct options and a valid answer for every question", () => {
    for (const quiz of quizzes) {
      for (const q of quiz.questions) {
        expect(new Set(q.options).size, q.question).toBe(4);
        expect(q.answer, q.question).toBeGreaterThanOrEqual(0);
        expect(q.answer, q.question).toBeLessThan(4);
        expect(q.explanation.length, q.question).toBeGreaterThan(10);
      }
    }
  });

  it("do not repeat a question", () => {
    const all = quizzes.flatMap((q) => q.questions.map((x) => x.question));
    expect(new Set(all).size).toBe(all.length);
  });

  it("are looked up by id", () => {
    expect(quizById("atom")?.title).toBeTruthy();
    expect(quizById("nope")).toBeUndefined();
  });
});
