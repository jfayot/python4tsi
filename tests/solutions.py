import json, tempfile, os, sys, contextlib, io
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path("public").resolve()))
from check import check, files
chapters = sorted(Path("src/content").resolve().glob("*.json"))
assert len(chapters) == 18
count = 0
with tempfile.TemporaryDirectory() as tmp:
    os.chdir(tmp)
    for name, text in files.items():
        Path(name).write_text(text)
    for path in chapters:
        c = json.loads(path.read_text())
        assert len(c["questions"]) == 15 and len(c["exercises"]) == 4
        with contextlib.redirect_stdout(io.StringIO()):
            exec(c["example"],dict(graphique=lambda a: None, image=lambda a: None))
        for ex in c["exercises"]:
            ns = {}
            exec(ex["solution"], ns)
            for verdict in check(ns, ex["tests"]):
                assert verdict["ok"], (path, ex["title"], verdict)
                count += 1
print(f"18 exemples et 72 solutions, {count} cas réussis.")
