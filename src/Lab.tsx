import { useEffect, useRef, useState } from "react";
import { EditorView, basicSetup } from "codemirror";
import { keymap } from "@codemirror/view";
import { indentWithTab } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { oneDark } from "@codemirror/theme-one-dark";
import {
  Play,
  Square,
  RotateCcw,
  ListChecks,
  Terminal,
  LoaderCircle,
} from "lucide-react";
import { useStore } from "./state";
import type { Exercise, Verdict } from "./model";
type Result = { ok: boolean; call: string; actual: string; expected: string };
type Plot = { bars?: number[]; pixels?: number[][] };
type Output = {
  error?: string;
  text?: string;
  plots?: Plot[];
  results?: Result[];
};
type Props = {
  id: string;
  initial: string;
  exercise?: Exercise;
  onTest?: (results: Verdict[], code: string) => void;
  assessment?: boolean;
  disabled?: boolean;
};
function explanation(error: string) {
  for (const [name, tip] of Object.entries({
    IndentationError: "Vérifiez les espaces au début de chaque bloc.",
    SyntaxError: "Vérifiez les parenthèses, guillemets et deux-points.",
    NameError: "Un nom est inconnu. Vérifiez son orthographe et sa définition.",
    TypeError: "Vérifiez le type des valeurs et les arguments de la fonction.",
    IndexError: "Cet indice dépasse les limites de la séquence.",
    ZeroDivisionError: "Le diviseur doit être non nul.",
    AssertionError: "Une condition vérifiée par assert est fausse.",
    RecursionError: "Vérifiez le cas de base et la taille des appels.",
    KeyError: "La clé est absente du dictionnaire.",
    FileNotFoundError: "Ce fichier est absent de la sandbox.",
    ModuleNotFoundError:
      "Ce module ne fait pas partie des bibliothèques disponibles.",
  })) {
    if (error.includes(name)) return tip;
  }
  return "Exécution interrompue. Vérifiez le message ci-dessous.";
}
function Chart({ plot }: { plot: Plot }) {
  const { bars, pixels } = plot;
  if (bars) {
    const max = Math.max(...bars, 1);
    return (
      <div className="bars">
        {bars.map((v, i) => (
          <div
            key={i}
            style={{ height: (100 * v) / max + "%" }}
            title={String(v)}
          >
            {bars.length <= 12 ? v : ""}
          </div>
        ))}
      </div>
    );
  }
  if (pixels?.length)
    return (
      <svg
        className="pixels"
        viewBox={"0 0 " + pixels[0].length + " " + pixels.length}
      >
        {pixels.map((row, y) =>
          row.map((v, x) => (
            <rect
              key={x + "," + y}
              x={x}
              y={y}
              width="1"
              height="1"
              fill={"rgb(" + v + "," + v + "," + v + ")"}
            />
          )),
        )}
      </svg>
    );
  return null;
}
export default function Lab({
  id,
  initial,
  exercise,
  onTest,
  assessment,
  disabled,
}: Props) {
  const { data, set } = useStore();
  const host = useRef<HTMLDivElement>(null);
  const editor = useRef<EditorView | null>(null);
  const worker = useRef<Worker | null>(null);
  const timer = useRef<number>(0);
  const [status, busy] = useState("");
  const [out, show] = useState<Output>({});
  function terminate() {
    worker.current?.terminate();
    worker.current = null;
    window.clearTimeout(timer.current);
  }
  function stop(message: string) {
    terminate();
    busy("");
    show({ text: message });
  }
  useEffect(() => {
    const view = new EditorView({
      doc: data.drafts[id] ?? initial,
      parent: host.current!,
      extensions: [
        basicSetup,
        python(),
        oneDark,
        EditorView.lineWrapping,
        keymap.of([indentWithTab]),
        EditorView.contentAttributes.of({
          "aria-label": "Code Python",
          spellcheck: "false",
        }),
        EditorView.updateListener.of((u) => {
          if (!u.docChanged) return;
          const code = u.state.doc.toString();
          set((d) => ({ ...d, drafts: { ...d.drafts, [id]: code } }));
          show({});
        }),
      ],
    });
    editor.current = view;
    return () => {
      view.destroy();
      terminate();
    };
  }, [id]);
  function run(test: boolean) {
    const code = editor.current!.state.doc.toString();
    terminate();
    show({});
    busy("Chargement de Python…");
    const w = new Worker("./runner.js", { type: "module" });
    worker.current = w;
    timer.current = window.setTimeout(
      () =>
        stop("Chargement impossible. Vérifiez votre connexion puis réessayez."),
      45000,
    );
    w.onerror = () =>
      stop("Impossible de démarrer Python. Rechargez la page pour réessayer.");
    w.onmessage = ({ data: r }) => {
      if (worker.current !== w) return;
      if (r.ready) {
        busy("Exécution…");
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(
          () =>
            stop(
              "Arrêt après 10 secondes. Vérifiez vos boucles et vos appels récursifs.",
            ),
          10000,
        );
        return;
      }
      terminate();
      busy("");
      show(r);
      if (
        test &&
        r.results?.length === exercise?.tests.length &&
        r.results?.length
      )
        onTest?.(
          r.results.map(({ ok, actual }: Result) => ({ ok, actual })),
          code,
        );
    };
    w.postMessage({ code, tests: test ? exercise?.tests : [] });
  }
  function reset() {
    if (confirm("Restaurer le code initial de cet éditeur ?")) {
      const e = editor.current!;
      e.dispatch({
        changes: { from: 0, to: e.state.doc.length, insert: initial },
      });
      show({});
    }
  }
  return (
    <div className={"lab " + (id === "free" ? "free" : "")}>
      <div className="labtop between">
        <b>
          <Terminal size={18} />
          Python 3
        </b>
        <button onClick={reset} disabled={!!status}>
          <RotateCcw />
          Réinitialiser
        </button>
      </div>
      <div ref={host} inert={!!status} className="editor" />
      <div className="actions">
        {status ? (
          <button
            className="outline"
            onClick={() => stop("Exécution arrêtée.")}
          >
            <Square />
            Arrêter
          </button>
        ) : (
          <>
            <button
              className={exercise ? "outline" : "primary"}
              onClick={() => run(false)}
            >
              <Play />
              Exécuter
            </button>
            {exercise && (
              <button
                className="primary"
                disabled={disabled}
                onClick={() => run(true)}
              >
                <ListChecks />
                {assessment ? "Terminer l’évaluation" : "Tester"}
              </button>
            )}
          </>
        )}
      </div>
      <div className="console" aria-live="polite">
        <b>Console</b>
        {status ? (
          <p>
            <LoaderCircle className="spin" />
            {status}
          </p>
        ) : (
          <>
            {out.error && (
              <>
                <p className="danger">{explanation(out.error)}</p>
                <pre>{out.error}</pre>
              </>
            )}
            {!out.error && (
              <pre>
                {out.text ?? "Exécutez le code pour voir le résultat."}
                {out.text === "" && !out.results?.length
                  ? "Exécution terminée. Utilisez print pour afficher une valeur."
                  : ""}
              </pre>
            )}
            {out.plots?.map((plot, i) => (
              <Chart key={i} plot={plot} />
            ))}
            {out.results?.map((r, i) => (
              <div key={i} className={r.ok ? "good" : "review"}>
                <b>
                  {r.ok ? "✓" : "✗"} {r.call}
                </b>{" "}
                → {r.actual}
                {!r.ok && " · attendu " + r.expected}
              </div>
            ))}
          </>
        )}
      </div>
      {id === "free" && (
        <details>
          <summary>Outils et fichiers disponibles</summary>
          <p>
            Python 3 et sa bibliothèque standard. Le fichier mesures.txt
            contient 2, 4 et 9 sur trois lignes. Utilisez graphique([2,4,9]) ou
            image([[0,255],[120,60]]) pour afficher des barres ou des pixels.
            Chaque exécution démarre dans un environnement neuf. Les saisies
            interactives avec input ne sont pas prises en charge.
          </p>
        </details>
      )}
    </div>
  );
}
