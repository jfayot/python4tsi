import { loadPyodide } from "./python/pyodide.mjs";
self.onmessage = async ({ data: { code, tests } }) => {
  try {
    const [py, checker] = await Promise.all([
      loadPyodide({ indexURL: new URL("./python/", location.href).href }),
      fetch("./check.py").then((r) => r.text()),
    ]);
    py.runPython(checker);
    py.globals.set("source", code);
    py.globals.set("cases", JSON.stringify(tests));
    postMessage({ ready: true });
    const result = py.runPython(`
import json, sys, traceback
for name, text in files.items():
    with open(name,'w') as f:
        f.write(text)
class Output:
    text = ""
    def write(self, s):
        self.text += s[:max(0,12000-len(self.text))]
        return len(s)
    def flush(self):
        pass
out = Output()
plots = []
def graphique(values):
    if len(values)>200 or len(plots)>=5 or not all(isinstance(v,(float,int)) and math.isfinite(v) and v>=0 for v in values):
        raise ValueError("Utilisez au plus 200 valeurs positives ou nulles et 5 graphiques")
    plots.append({"bars":list(values)})
def image(rows):
    if not 0<len(rows)<=128 or not 0<len(rows[0])<=128 or len(plots)>=5 or not all(len(r)==len(rows[0]) and all(isinstance(p,int) and 0<=p<=255 for p in r) for r in rows):
        raise ValueError("Image rectangulaire de gris entiers de 0 à 255, 128 × 128 maximum")
    plots.append({"pixels":[list(r) for r in rows]})
ns = dict(graphique=graphique,image=image, __name__="__main__")
error = ""
results = []
before = sys.stdout,sys.stderr
try:
    sys.stdout = sys.stderr = out
    exec(compile(source,'programme.py','exec'),ns)
    results = check(ns,json.loads(cases))
except BaseException as e:
    error = ''.join(traceback.format_exception(type(e), e, e.__traceback__.tb_next))[-3000:]
finally:
    sys.stdout,sys.stderr = before
json.dumps(dict(text=out.text + ("… [sortie limitée]" if len(out.text)>=12000 else ""),error=error,results=results,plots=plots))
`);
    postMessage(JSON.parse(result));
  } catch (err) {
    postMessage({ error: String(err) });
  }
};
