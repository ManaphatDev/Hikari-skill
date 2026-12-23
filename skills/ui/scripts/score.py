#!/usr/bin/env python3
"""A repeatable 0-100 score from uiscan findings: the same files always give the same number.

    python3 score.py PATH [PATH...]

100 minus a penalty per finding by severity (4: 15, 3: 8, 2: 3, 1: 1), counting each rule at most
three times. The weights are this plugin's own choice, not a standard. It reads code only.
"""
import collections
import json
import pathlib
import subprocess
import sys

PENALTY = {4: 15, 3: 8, 2: 3, 1: 1}
SCAN = pathlib.Path(__file__).resolve().parent.parent / "references" / "review" / "scripts" / "uiscan.py"


def main(paths):
    missing = [p for p in paths if not pathlib.Path(p).exists()]
    if not paths or missing:
        print(f"NOT MEASURED: no such path {missing or '(none given)'}", file=sys.stderr)
        return 2
    r = subprocess.run([sys.executable, "-I", str(SCAN), *paths, "--json"], capture_output=True, text=True)
    try:
        found = json.loads(r.stdout)
    except json.JSONDecodeError:
        print("NOT MEASURED: uiscan did not run: " + r.stderr[-300:], file=sys.stderr)
        return 2
    seen, lost = collections.Counter(), 0
    for f in found:
        seen[f["rule"]] += 1
        if seen[f["rule"]] <= 3:
            lost += PENALTY.get(int(f.get("sev", f.get("severity", 1))), 1)
    score = max(0, 100 - lost)
    grade = next(g for g, low in (("A", 90), ("B", 80), ("C", 70), ("D", 60), ("F", 0)) if score >= low)
    print(f"score {score}/100 (grade {grade}) from {len(found)} finding(s)")
    for rule, n in seen.most_common():
        print(f"  {n} x {rule}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
