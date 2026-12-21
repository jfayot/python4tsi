import { memo, useRef, useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { BookOpen, List, Play, X } from "lucide-react";
import { chapters, num } from "./model";
import Lab from "./Lab";
import Demo from "./Demo";

const courses = import.meta.glob<string>("./content/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});
const plugins = [remarkGfm];

function Snippet({ code, draft }: { code: string; draft: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <div className="snippet">
      <div className="between">
        <strong>Python</strong>
        <button
          className="inline"
          onClick={() => {
            setOpen(true);
            ref.current?.showModal();
          }}
        >
          <Play size={15} />
          Tester cet exemple
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
      <dialog
        className="example-dialog"
        ref={ref}
        onClose={() => setOpen(false)}
        aria-label="Tester cet exemple"
      >
        <div className="between">
          <h2>Exemple interactif</h2>
          <button
            aria-label="Fermer l’exemple"
            onClick={() => ref.current?.close()}
          >
            <X />
          </button>
        </div>
        {open && <Lab id={draft} initial={code} />}
      </dialog>
    </div>
  );
}

function jump(id: string) {
  const target = document.getElementById(id);
  target?.focus({ preventScroll: true });
  target?.scrollIntoView({ block: "start" });
}

export default memo(function Revision({ id }: { id: number }) {
  const c = chapters[id - 1];
  const [brief, setBrief] = useState(false);
  const sections = courses["./content/" + num(id) + ".md"]
    .trim()
    .split(/^## /m)
    .slice(1)
    .map((text) => {
      const [title, ...lines] = text.split("\n");
      return { title, body: lines.join("\n").trim() };
    });
  const draft = id + "-0";
  let example = 0;
  return (
    <div className="study sheet">
      <article className="card pad prose">
        <span id="overview" tabIndex={-1} className="eyebrow">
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
        <div className="sheet-nav">
          <div className="toggle">
            {[false, true].map((mode) => (
              <button
                key={String(mode)}
                aria-pressed={mode === brief}
                onClick={() => {
                  setBrief(mode);
                  jump("overview");
                }}
              >
                {mode ? "En bref" : "Cours détaillé"}
              </button>
            ))}
          </div>
          <label className="inline">
            <List size={17} />
            Sommaire
            <select
              aria-label="Sommaire"
              value=""
              onChange={(e) => jump(e.target.value)}
            >
              <option value="" disabled>
                Accès rapide
              </option>
              <option value="overview">Début de la fiche</option>
              {!brief &&
                sections.map(({ title }, i) => (
                  <option value={"part-" + i} key={title}>
                    {num(i + 1)} · {title}
                  </option>
                ))}
              <option value="essential">Piège fréquent et synthèse</option>
              <option value="workbench">Éditeur Python</option>
            </select>
          </label>
        </div>
        {brief ? (
          <Markdown>{c.lesson}</Markdown>
        ) : (
          sections.map(({ title, body }, i) => (
            <section key={title}>
              <h2 tabIndex={-1} id={"part-" + i}>
                <span>{num(i + 1)}</span>
                {title}
              </h2>
              {body.split(/^```python\n([\s\S]*?)^```$/gm).map((part, k) =>
                k % 2 ? (
                  <Snippet
                    key={k}
                    code={part.trimEnd()}
                    draft={draft + "-ex" + ++example}
                  />
                ) : (
                  <Markdown
                    key={k}
                    remarkPlugins={plugins}
                    components={{
                      table: ({ children }) => (
                        <div className="sheet-table">
                          <table>{children}</table>
                        </div>
                      ),
                    }}
                  >
                    {part}
                  </Markdown>
                ),
              )}
            </section>
          ))
        )}
        <p className="pitfall" id="essential" tabIndex={-1}>
          <b>Piège fréquent</b>
          <br />
          {c.pitfall}
        </p>
        <div className="tip">
          <h3>À retenir</h3>
          <p>{c.remember}</p>
        </div>
      </article>
      <div className="stack sheet-lab">
        <Demo id={id} />
        <div id="workbench" tabIndex={-1}>
          <Lab id={draft} initial={c.example} />
          <button className="inline" onClick={() => jump("overview")}>
            Retour au début de la fiche ↑
          </button>
        </div>
      </div>
    </div>
  );
});
