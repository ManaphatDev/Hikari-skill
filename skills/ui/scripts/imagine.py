#!/usr/bin/env python3
"""Make one picture with the Antigravity CLI (agy), headless. Images only.

    python3 imagine.py "prompt" --out picture.png

Exit 0: saved. Exit 2: unavailable (not installed, not signed in, quota, no image) -> use the fallback.
Never passes --dangerously-skip-permissions.
"""
import argparse
import os
import pathlib
import shutil
import subprocess
import sys
import time

IMAGE = {".png", ".jpg", ".jpeg", ".webp"}


def find_agy():
    found = os.environ.get("AGY_EXE") or shutil.which("agy")
    if found:
        return found
    local = os.environ.get("LOCALAPPDATA")
    exe = pathlib.Path(local) / "agy" / "bin" / "agy.exe" if local else None
    return str(exe) if exe and exe.exists() else None


def unavailable(why):
    print(f"image generation unavailable: {why}", file=sys.stderr)
    sys.exit(2)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("prompt")
    ap.add_argument("--out", required=True)
    ap.add_argument("--timeout", type=int, default=300)
    a = ap.parse_args()
    agy = find_agy()
    if not agy:
        unavailable("agy is not installed")
    # where agy keeps what it makes (taken from a community skill; override with AGY_BRAIN_DIR)
    brain = pathlib.Path(os.environ.get("AGY_BRAIN_DIR") or pathlib.Path.home() / ".gemini" / "antigravity-cli" / "brain")
    start = time.time()
    prompt = f"Generate exactly one image and do nothing else. Do not edit files or run commands. Image: {a.prompt}"
    try:
        r = subprocess.run([agy, "-p", prompt, "--output-format", "json"], capture_output=True, text=True,
                           timeout=a.timeout, stdin=subprocess.DEVNULL)
    except (subprocess.TimeoutExpired, OSError) as e:
        unavailable(type(e).__name__)
    if r.returncode:
        unavailable((r.stderr or r.stdout).strip()[:200] or f"agy exited {r.returncode}")
    made = [p for p in brain.rglob("*") if p.suffix.lower() in IMAGE and p.stat().st_mtime >= start - 1] if brain.exists() else []
    if not made:
        unavailable("agy finished without an image (not signed in, out of quota, or another output folder)")
    newest = max(made, key=lambda p: p.stat().st_mtime)
    out = pathlib.Path(a.out).with_suffix(newest.suffix.lower())
    out.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(newest, out)
    print(out)


if __name__ == "__main__":
    main()
