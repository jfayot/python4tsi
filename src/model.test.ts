import { expect, test } from "vitest";
import {
  blank,
  chapters,
  empty,
  fresh,
  parseData,
  passed,
  score,
  summary,
  valid,
} from "./model";
test("contenus complets et questions corrigées", () => {
  expect(chapters).toHaveLength(18);
  for (const c of chapters) {
    expect(c.questions).toHaveLength(15);
    expect(new Set(c.questions.map((q) => q.prompt)).size).toBe(15);
    for (const q of c.questions) {
      expect(q.options[q.answer]).toBeTruthy();
      expect(q.options).toHaveLength(3);
      expect(q.explanations).toHaveLength(q.options.length);
      expect(new Set(q.explanations).size).toBe(q.options.length);
      for (const explanation of q.explanations) {
        expect(explanation.trim()).not.toBe("");
      }
      expect(c.skills[q.skill]).toBeTruthy();
    }
    expect(c.exercises).toHaveLength(4);
    for (const ex of c.exercises)
      expect(ex.tests.length).toBeGreaterThanOrEqual(3);
    expect(score(c, blank())).toBe(0);
  }
});
test("seuils, séries alternées et conservation de la réussite", () => {
  const d = empty(),
    c = chapters[0];
  const p = fresh();
  d.chapters[1] = p;
  for (const i of [0, 1]) {
    const answers = c.questions
      .slice(5 + i * 5, 10 + i * 5)
      .map((q) => q.answer);
    const a = {
      answers,
      passed: c.exercises[2 + i].tests.length,
      date: 1,
      code: "",
      revealed: false,
    };
    expect(passed(c, { ...a, revealed: true }, i)).toBe(false);
    expect(passed(c, { ...a, passed: a.passed - 1 }, i)).toBe(false);
    answers[0] = (answers[0] + 1) % 3;
    expect(passed(c, a, i)).toBe(true);
    p.attempts.push({ ...a, answers: [...answers] });
    answers[1] = (answers[1] + 1) % 3;
    expect(passed(c, a, i)).toBe(false);
  }
  p.attempts.push({ ...p.attempts[0], passed: 0 });
  expect(valid(d, 1)).toBe(true);
  expect(summary(d).percent).toBe(6);
  expect(parseData(JSON.stringify(d))).toEqual(d);
});
test("les exemples ont des brouillons indépendants et les anciennes sauvegardes restent valides", () => {
  const d = empty();
  d.drafts["1-0"] = "print(1)";
  expect(parseData(JSON.stringify(d))).toEqual(d);
  d.drafts["1-0-ex1"] = "print(2)";
  d.drafts["18-0-ex6"] = "print(3)";
  expect(parseData(JSON.stringify(d))).toEqual(d);
});
test("refus des sauvegardes incompatibles", () => {
  for (const data of [
    {},
    null,
    { ...empty(), version: 2 },
    { ...empty(), chapters: { 1: { ...fresh(), step: 5 } } },
    { ...empty(), drafts: { free: 23 } },
  ]) {
    expect(() => parseData(JSON.stringify(data))).toThrow();
  }
});
