import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import Markdown from "react-markdown";
import {
  ArrowLeft,
  ArrowRight,
  Lightbulb,
  Check,
  RotateCcw,
  BookOpen,
} from "lucide-react";
import { useStore } from "./state";
import {
  chapters,
  num,
  steps,
  url,
  blank,
  fresh,
  score,
  passed,
  semester,
  type Progress,
  type Exercise,
  type Verdict,
} from "./model";
import Lab from "./Lab";
import Demo from "./Demo";
import AnswerReview from "./AnswerReview";
import Report from "./Report";

export default function Course() {
  const params = useParams(),
    id = Number(params.id),
    step = Number(params.step);
  if (
    !Number.isInteger(id) ||
    !chapters[id - 1] ||
    !Number.isInteger(step) ||
    !steps[step]
  )
    return <Navigate to="/" replace />;
  return <Lesson id={id} step={step} />;
}
function Solution({ ex }: { ex: Exercise }) {
  return (
    <section className="solution">
      <h3>Correction expliquée</h3>
      <p>{ex.why}</p>
      <pre>{ex.solution}</pre>
    </section>
  );
}
function Lesson({ id, step }: { id: number; step: number }) {
  const { data, set } = useStore();
  const p = data.chapters[id] ?? fresh(),
    c = chapters[id - 1];
  const [mobile, tab] = useState(false);
  const [hint, hints] = useState(0);
  const [tested, mark] = useState<number>();
  const exam = step === 4,
    practice = step === 2 || step === 3;
  const attempt = p.attempts.length - (p.finished ? 1 : 0);
  const a = p.attempts[attempt];
  const offset = exam ? 5 + 5 * (attempt % 2) : 0;
  const idx = exam ? 2 + (attempt % 2) : step - 2;
  const ex = c.exercises[idx];
  const picks = exam ? (a?.answers ?? p.answers) : p.quiz;
  const complete = exam ? p.finished : p.quizDone;
  const points = score(c, picks, offset);
  const questions = c.questions.slice(offset, offset + 5);
  const ready = !picks.includes(-1);
  const draft = id + "-" + step;
  const success = exam && a && passed(c, a, attempt);
  const initial = ex
    ? "def " +
      ex.signature +
      ":\n    # Complétez cette fonction\n    pass\n\nprint(" +
      ex.tests[0].call +
      ")"
    : "";
  function update(change: Partial<Progress>, clear = false) {
    set((d) => {
      const drafts = { ...d.drafts };
      if (clear) delete drafts[draft];
      return {
        ...d,
        last: id,
        drafts,
        chapters: {
          ...d.chapters,
          [id]: { ...(d.chapters[id] ?? fresh()), step, ...change },
        },
      };
    });
  }
  useEffect(() => update({}), [id, step]);
  function finish(
    results: Verdict[] | undefined,
    code: string,
    revealed = false,
  ) {
    const n = results?.filter((r) => r.ok).length ?? 0;
    if (exam) {
      update({
        attempts: [
          ...p.attempts,
          {
            date: Date.now(),
            answers: picks,
            code,
            passed: n,
            results,
            revealed,
          },
        ],
        finished: true,
      });
      window.scrollTo(0, 0);
    } else {
      mark(n);
      if (n === ex.tests.length && !p.solved.includes(idx))
        update({ solved: [...p.solved, idx] });
    }
  }
  function reveal() {
    if (exam) {
      if (
        confirm(
          "Terminer cette tentative sans la valider et afficher toute la correction ?",
        )
      )
        finish(undefined, data.drafts[draft] ?? initial, true);
    } else update({ shown: [...p.shown, idx] });
  }
  const next = (
    <Link
      className="primary"
      to={step < 4 ? url(id, step + 1) : id === 18 ? "/acquis" : url(id + 1)}
    >
      {step < 4
        ? steps[step + 1]
        : id === 18
          ? "Mes acquis"
          : "Chapitre suivant"}
      <ArrowRight />
    </Link>
  );
  const quiz = (
    <div className="stack">
      {questions.map((q, i) => (
        <fieldset className="card pad question" key={offset + i}>
          <legend className="sr-only">Question {i + 1}</legend>
          <h3>
            {i + 1}. {q.prompt}
          </h3>
          {q.options.map((s, k) => (
            <label
              key={k}
              className={
                complete && k === q.answer
                  ? "good"
                  : picks[i] === k
                    ? complete
                      ? "review"
                      : "chosen"
                    : ""
              }
            >
              <input
                type="radio"
                name={"q" + i}
                checked={picks[i] === k}
                disabled={complete}
                onChange={() => {
                  const values = picks.slice();
                  values[i] = k;
                  update(exam ? { answers: values } : { quiz: values });
                }}
              />
              <span>
                {s}
                {complete && picks[i] === k && k !== q.answer && (
                  <span className="choice-explanation">
                    {q.explanations[k]}
                  </span>
                )}
              </span>
              {complete && q.answer === k && <Check size={18} />}
            </label>
          ))}
          {complete && (
            <>
              <p>
                <b>
                  {picks[i] < 0
                    ? "Sans réponse."
                    : picks[i] === q.answer
                      ? "Bonne réponse !"
                      : "À retenir."}
                </b>{" "}
                {q.explanations[q.answer]}
              </p>
              <details>
                <summary>Comprendre les autres choix</summary>
                {q.options.map(
                  (option, k) =>
                    k !== q.answer &&
                    k !== picks[i] && (
                      <div key={k}>
                        <strong>{option}</strong> · {q.explanations[k]}
                      </div>
                    ),
                )}
              </details>
            </>
          )}
        </fieldset>
      ))}
    </div>
  );
  const correction = ex && <Solution ex={ex} />;
  const task = ex && (
    <>
      <h2>{ex.title}</h2>
      <p>{ex.task}</p>
      <pre>
        {ex.tests[0].call} → {ex.tests[0].expected}
      </pre>
    </>
  );
  const firstMiss = questions.findIndex((q, i) => q.answer !== picks[i]);
  const wrong = [
    ...new Set(
      questions
        .filter((q, i) => q.answer !== picks[i])
        .map((q) => c.skills[q.skill]),
    ),
  ];
  const lab = ex && (
    <Lab
      key={draft + attempt}
      id={draft}
      initial={initial}
      exercise={ex}
      onTest={finish}
      assessment={exam}
      disabled={exam && !ready}
    />
  );
  return (
    <div className="course">
      <Link className="back" to="/">
        <ArrowLeft />
        Parcours · Semestre {semester(id)}
      </Link>
      <h1>
        {num(id)}. {c.title}
      </h1>
      <div className="tabs">
        {steps.map((s, k) => (
          <Link
            key={s}
            to={url(id, k)}
            aria-current={step === k ? "step" : undefined}
          >
            {s}
          </Link>
        ))}
      </div>
      {step === 0 && (
        <>
          <div className="study">
            <article className="card pad prose">
              <span className="eyebrow">
                <BookOpen size={16} />
                Fiche de révision
              </span>
              <p className="objective">{c.objective}</p>
              <p className="needs">Prérequis · {c.prereq}</p>
              <div className="chips">
                {c.skills.map((s) => (
                  <span key={s}>{s}</span>
                ))}
              </div>
              <Markdown>{c.lesson}</Markdown>
              <p className="pitfall">
                <b>Piège fréquent</b>
                <br />
                {c.pitfall}
              </p>
              <div className="tip">
                <h3>
                  <Lightbulb />À retenir
                </h3>
                <p>{c.remember}</p>
              </div>
            </article>
            <div className="stack">
              <Demo id={id} />
              <Lab id={draft} initial={c.example} />
            </div>
          </div>
          <div className="end">{next}</div>
        </>
      )}
      {(step === 1 || exam) && (
        <section className="quiz stack">
          <div className="between">
            <h2>
              {exam
                ? "Évaluation · série " + (attempt % 2 ? "B" : "A")
                : "QCM d’entraînement"}
            </h2>
            <b>
              {complete ? points : picks.filter((v) => v >= 0).length}/5{" "}
              {complete ? "bonnes réponses" : "réponses"}
            </b>
          </div>
          {exam && !complete && (
            <p>
              Pour valider le chapitre, obtenez au moins 4/5 au QCM et
              réussissez tous les tests Python. Vous pouvez relire la fiche à
              tout moment.
            </p>
          )}
          {complete && (
            <div
              className={
                "pad card " +
                ((exam ? success : points >= 4) ? "good" : "review")
              }
              data-pass={!!success}
            >
              <h2>
                {exam
                  ? success
                    ? "Chapitre validé !"
                    : a.revealed
                      ? "Correction consultée"
                      : "Notions à consolider"
                  : "Votre résultat · " + points + "/5"}
              </h2>
              {exam && (
                <p>
                  {a.revealed
                    ? "Tentative terminée sans validation."
                    : a.passed +
                      " / " +
                      ex.tests.length +
                      " tests Python réussis."}{" "}
                  {success
                    ? "Vous pouvez passer à la suite."
                    : "Nous vous conseillons de réviser avant de poursuivre."}
                </p>
              )}
              {wrong.length > 0 && <p>À revoir · {wrong.join(", ")}.</p>}
              {points === questions.length - 1 && (
                <AnswerReview
                  question={questions[firstMiss]}
                  choice={picks[firstMiss]}
                  number={firstMiss + 1}
                />
              )}
              <div className="actions">
                <Link className="outline" to={url(id)}>
                  Relire la fiche
                </Link>
                {exam && !success && (
                  <Link className="outline" to={url(id, 2)}>
                    Refaire les exercices
                  </Link>
                )}
                <button
                  className="outline"
                  onClick={() => {
                    update(
                      exam
                        ? { answers: blank(), finished: false }
                        : { quiz: blank(), quizDone: false },
                      exam,
                    );
                    window.scrollTo(0, 0);
                  }}
                >
                  <RotateCcw />
                  Réessayer
                </button>
                {next}
              </div>
            </div>
          )}
          {quiz}
          {!exam && !complete && (
            <div className="end">
              <button
                className="primary"
                onClick={() => {
                  update({ quizDone: true });
                  window.scrollTo(0, 0);
                }}
              >
                Corriger le QCM <Check />
              </button>
            </div>
          )}
          {exam && (
            <div className="card pad stack">
              {task}
              {complete ? (
                <>
                  <Report ex={ex} attempt={a} />
                  {correction}
                </>
              ) : (
                <>
                  {!ready && (
                    <p>
                      Répondez aux cinq questions pour soumettre votre code.
                    </p>
                  )}
                  {lab}
                  <button className="inline" onClick={reveal}>
                    Terminer et voir la correction sans valider
                  </button>
                </>
              )}
            </div>
          )}
          {complete && <div className="end">{next}</div>}
        </section>
      )}
      {practice && (
        <>
          <div className="toggle mobiletabs">
            <button aria-pressed={!mobile} onClick={() => tab(false)}>
              Énoncé
            </button>
            <button aria-pressed={mobile} onClick={() => tab(true)}>
              Code et tests
            </button>
          </div>
          <div className={"study practice " + (mobile ? "coding" : "reading")}>
            <div className="card pad stack">
              {task}
              {hint >= 1 && <div className="tip">{ex.hint}</div>}
              {hint >= 2 && (
                <pre>
                  {ex.solution.split("\n")[1].trim().startsWith("return ")
                    ? "Autre exemple · " +
                      ex.tests[1].expected +
                      " pour " +
                      ex.tests[1].call
                    : ex.solution.split("\n")[1]}
                </pre>
              )}
              {hint < 2 && (
                <button className="inline" onClick={() => hints(hint + 1)}>
                  <Lightbulb size={18} />
                  Indice {hint + 1}/2
                </button>
              )}
              <button className="primary mobiletabs" onClick={() => tab(true)}>
                Passer au code <ArrowRight />
              </button>
            </div>
            <div>{lab}</div>
          </div>
          <div className="card pad result">
            {tested !== undefined && (
              <h3>
                {tested}/{ex.tests.length} tests réussis
              </h3>
            )}
            {p.solved.includes(idx) || p.shown.includes(idx) ? (
              correction
            ) : (
              <button className="inline" onClick={reveal}>
                Voir la correction
              </button>
            )}
          </div>
          <div className="end">{next}</div>
        </>
      )}
    </div>
  );
}
