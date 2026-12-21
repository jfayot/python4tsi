import type sample from "./content/01.json";
export type Chapter = typeof sample;
export type Exercise = Chapter["exercises"][number];
export const chapters = Object.entries(
  import.meta.glob<Chapter>("./content/*.json", {
    eager: true,
    import: "default",
  }),
)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, value]) => value);
export const num = (n: number) => String(n).padStart(2, "0");
export const semester = (id: number) => (id <= 10 ? 1 : 2);
export const steps = ["Fiche", "QCM", "Exercice 1", "Exercice 2", "Évaluation"];
export const url = (id: number, step = 0) => "/chapitre/" + id + "/" + step;
export const blank = () => [-1, -1, -1, -1, -1];
export type Verdict = { ok: boolean; actual: string };
export type Attempt = {
  results?: Verdict[];
  answers: number[];
  date: number;
  passed: number;
  code: string;
  revealed: boolean;
};
export function fresh() {
  return {
    step: 0,
    quiz: blank(),
    quizDone: false,
    solved: [] as number[],
    shown: [] as number[],
    attempts: [] as Attempt[],
    answers: blank(),
    finished: false,
  };
}
export type Progress = ReturnType<typeof fresh>;
export type Data = {
  version: 1;
  last: number;
  chapters: Record<number, Progress>;
  drafts: Record<string, string>;
};
export const empty = (): Data => ({
  version: 1,
  last: 0,
  chapters: {},
  drafts: {},
});
export function score(c: Chapter, picks: number[], offset = 0) {
  return picks.filter((v, i) => c.questions[offset + i].answer === v).length;
}
export function passed(c: Chapter, a: Attempt, i: number) {
  return (
    !a.revealed &&
    score(c, a.answers, 5 + 5 * (i % 2)) >= 4 &&
    a.passed === c.exercises[2 + (i % 2)].tests.length
  );
}
export function valid(data: Data, id: number) {
  return !!data.chapters[id]?.attempts.some((a, i) =>
    passed(chapters[id - 1], a, i),
  );
}
export const ids = chapters.map((_, i) => i + 1);
export function summary(data: Data) {
  const all = Object.values(data.chapters);
  const done = ids.filter((i) => valid(data, i)).length;
  const quizzes = ids.filter((i) => data.chapters[i]?.quizDone);
  const points = quizzes.reduce(
    (s, i) => s + score(chapters[i - 1], data.chapters[i].quiz),
    0,
  );
  const solved = all.reduce((s, p) => s + p.solved.length, 0);
  const current =
    data.last && !valid(data, data.last)
      ? data.last
      : (ids.find((i) => !valid(data, i)) ?? 18);
  return {
    done,
    percent: Math.round((100 * done) / chapters.length),
    current,
    solved,
    average: quizzes.length ? Math.round((points * 20) / quizzes.length) : null,
  };
}
function ints(x: unknown, max: number): x is number[] {
  return (
    Array.isArray(x) &&
    x.every((i) => Number.isInteger(i) && i >= 0 && i <= max) &&
    x.length === new Set(x).size
  );
}
function picks(x: number[]) {
  return (
    Array.isArray(x) &&
    x.length === 5 &&
    x.every((v) => [-1, 0, 1, 2].includes(v))
  );
}
function record(x: unknown) {
  return !!x && typeof x === "object" && !Array.isArray(x);
}
export function parseData(raw: string): Data {
  const d: Data = JSON.parse(raw);
  if (
    d?.version !== 1 ||
    !Number.isInteger(d.last) ||
    d.last < 0 ||
    d.last > 18 ||
    !record(d.chapters) ||
    !record(d.drafts) ||
    !Object.entries(d.drafts).every(
      ([k, s]) =>
        /^(free|([1-9]|1[0-8])-(0(-ex[1-9]\d*)?|2|3|4))$/.test(k) &&
        typeof s === "string",
    ) ||
    (d.last && !d.chapters[d.last])
  )
    throw Error();
  for (const [key, p] of Object.entries(d.chapters)) {
    const id = Number(key);
    if (
      !ids.includes(id) ||
      key !== String(id) ||
      !steps[p.step] ||
      !Number.isInteger(p.step) ||
      !picks(p.quiz) ||
      !picks(p.answers) ||
      typeof p.quizDone !== "boolean" ||
      typeof p.finished !== "boolean" ||
      !ints(p.solved, 1) ||
      !ints(p.shown, 1) ||
      !Array.isArray(p.attempts) ||
      (p.finished && !p.attempts.length) ||
      !p.attempts.every(
        (a, i) =>
          picks(a.answers) &&
          (!a.results ||
            (Array.isArray(a.results) &&
              a.results.length ===
                chapters[id - 1].exercises[2 + (i % 2)].tests.length &&
              a.results.every(
                (v) =>
                  typeof v.ok === "boolean" && typeof v.actual === "string",
              ))) &&
          Number.isInteger(a.date) &&
          Number.isFinite(new Date(a.date).getTime()) &&
          typeof a.code === "string" &&
          typeof a.revealed === "boolean" &&
          Number.isInteger(a.passed) &&
          a.passed >= 0 &&
          a.passed <= chapters[id - 1].exercises[2 + (i % 2)].tests.length,
      )
    )
      throw Error();
  }
  return d;
}
