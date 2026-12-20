import { useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
const demos = {
  7: {
    title: "Chercher 8 par dichotomie",
    values: [1, 3, 5, 6, 8, 9, 10],
    frames: [
      [0, 6, 3],
      [4, 6, 5],
      [4, 4, 4],
    ],
    labels: [
      "6 < 8, gardez la moitié droite.",
      "9 > 8, gardez la moitié gauche.",
      "8 trouvé à l’indice 4.",
    ],
  },
  8: {
    title: "Pile des appels",
    frames: [
      ["abc"],
      ["abc", "bc"],
      ["abc", "bc", "c"],
      ["abc", "bc", "c", "∅"],
      ["abc", "bc", "c"],
      ["abc", "bc"],
      ["abc"],
    ],
    labels: [
      "Appel initial",
      "Retirez a",
      "Retirez b",
      "Cas de base, retour vide",
      "Retour de c",
      "Retour de cb",
      "Retour de cba",
    ],
  },
  10: {
    title: "Tri par sélection",
    frames: [
      [4, 1, 3, 2],
      [1, 4, 3, 2],
      [1, 2, 3, 4],
      [1, 2, 3, 4],
    ],
    labels: [
      "Le minimum est 1.",
      "1 est placé. Le minimum restant est 2.",
      "2 est placé. Le minimum restant est 3.",
      "3 est déjà placé. Le tri est terminé.",
    ],
  },
  18: { title: "Parcours depuis 0", frames: [0, 1, 2, 3, 4], labels: [] },
};
export default function Demo({ id }: { id: number }) {
  const [i, step] = useState(0),
    [deep, toggle] = useState(false);
  const demo = demos[id as keyof typeof demos];
  if (!demo) return null;
  const last = i === demo.frames.length - 1,
    order = deep ? [0, 1, 3, 4, 2] : [0, 1, 2, 3, 4];
  return (
    <section className="card pad stack demo">
      <h3>{demo.title}</h3>
      {id === 7 && (
        <div>
          {demos[7].values.map((v, k) => {
            const [a, b, m] = demos[7].frames[i];
            return (
              <b
                key={k}
                className={k === m ? "focus" : k < a || k > b ? "dim" : ""}
              >
                {v}
              </b>
            );
          })}
        </div>
      )}
      {id === 8 && (
        <div>
          {demos[8].frames[i].map((v, k) => (
            <b
              key={v}
              className={k === demos[8].frames[i].length - 1 ? "focus" : ""}
            >
              {v}
            </b>
          ))}
        </div>
      )}
      {id === 10 && (
        <div>
          {demos[10].frames[i].map((v, k) => (
            <b key={v} className={k < i || last ? "focus" : ""}>
              {v}
            </b>
          ))}
        </div>
      )}
      {id === 18 && (
        <>
          <div className="toggle">
            <button
              aria-pressed={!deep}
              onClick={() => {
                toggle(false);
                step(0);
              }}
            >
              Largeur
            </button>
            <button
              aria-pressed={deep}
              onClick={() => {
                toggle(true);
                step(0);
              }}
            >
              Profondeur
            </button>
          </div>
          <svg viewBox="0 0 260 155" height="155">
            <path
              d="M75 132L95 78L130 24L196 78M95 78L130 132"
              fill="none"
              stroke="#85978e"
              strokeWidth="2"
            />
            {[
              [130, 24],
              [95, 78],
              [196, 78],
              [75, 132],
              [130, 132],
            ].map(([x, y], k) => (
              <g key={k}>
                <circle
                  cx={x}
                  cy={y}
                  r={19}
                  fill={order.indexOf(k) <= i ? "#13654d" : "#ebefe9"}
                />
                <text
                  x={x}
                  y={y + 5}
                  textAnchor="middle"
                  fill={order.indexOf(k) <= i ? "white" : "black"}
                >
                  {k}
                </text>
              </g>
            ))}
          </svg>
        </>
      )}
      <p>
        {id === 18
          ? "Visites · " + order.slice(0, i + 1).join(" → ")
          : demo.labels[i]}
      </p>
      <button className="inline" onClick={() => step(last ? 0 : i + 1)}>
        {last ? (
          <>
            <RotateCcw size={16} />
            Rejouer
          </>
        ) : (
          <>
            Étape suivante <ArrowRight size={16} />
          </>
        )}
      </button>
    </section>
  );
}
