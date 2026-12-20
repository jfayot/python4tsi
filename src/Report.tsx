import type { Exercise, Attempt } from "./model";
export default function Report({
  ex,
  attempt,
}: {
  ex: Exercise;
  attempt: Attempt;
}) {
  return (
    <div className="stack report">
      {attempt.results?.map((result, i) => (
        <div className={result.ok ? "good" : "review"} key={i}>
          <strong>
            {result.ok ? "✓" : "✗"} {ex.tests[i].call}
          </strong>{" "}
          → {result.actual}
          {!result.ok && <div>Résultat attendu · {ex.tests[i].expected}</div>}
        </div>
      ))}
      <details>
        <summary>Mon code</summary>
        <pre>{attempt.code}</pre>
      </details>
    </div>
  );
}
