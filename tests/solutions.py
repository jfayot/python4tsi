import re, json, tempfile, os, sys, contextlib, io
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path("public").resolve()))
from check import check, files
chapters = sorted(Path("src/content").resolve().glob("*.json"))
assert len(chapters) == 18
count = 0
snippets = 0
with tempfile.TemporaryDirectory() as tmp:
    os.chdir(tmp)
    for name, text in files.items():
        Path(name).write_text(text)
    for path in chapters:
        c = json.loads(path.read_text())
        assert len(c["questions"]) == 15 and len(c["exercises"]) == 4
        with contextlib.redirect_stdout(io.StringIO()):
            exec(c["example"],dict(graphique=lambda a: None, image=lambda a: None))
        course = path.with_suffix(".md").read_text()
        examples = re.findall(r"^```python\n([\s\S]*?)^```$", course, re.M)
        assert len(examples) >= 3 and course.count("```") == 2 * len(examples), path
        assert course.startswith("## ") and course.count("\n## ") >= 5, path
        for i, example in enumerate(examples, 1):
            for name, text in files.items():
                Path(name).write_text(text)
            program = compile(example, f"{path.stem}.md exemple {i}", "exec")
            with contextlib.redirect_stdout(io.StringIO()) as output:
                exec(program, dict(graphique=lambda a: None, image=lambda a: None))
            assert output.getvalue(), (path, i)
            snippets += 1
        for ex in c["exercises"]:
            ns = {}
            exec(ex["solution"], ns)
            for verdict in check(ns, ex["tests"]):
                assert verdict["ok"], (path, ex["title"], verdict)
                count += 1
print(f"18 exemples principaux, {snippets} extraits de cours et 72 solutions, {count} cas réussis.")
