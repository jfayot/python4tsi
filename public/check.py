import math

def check(namespace, tests):
    results = []
    for case in tests:
        expected = case["expected"]
        try:
            actual = eval(case["call"], namespace)
            target = eval(expected)
            if isinstance(target, (int, float)) and not isinstance(target, bool):
                ok = type(actual) in (float, int) and math.isclose(actual, target, rel_tol=1e-12, abs_tol=1e-7)
            else:
                ok = type(actual) is type(target) and actual == target
            value = repr(actual)[:350]
        except Exception as error:
            value = type(error).__name__
            ok = expected == value == "AssertionError"
        results.append({"ok": bool(ok), "actual": value, **case})
    return results

files = {"mesures.txt":"2\n4\n9\n","vide.txt":"","essai.txt":"-1 3"}
