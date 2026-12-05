"""Scene linter: catches the mistakes the client already rejected, BEFORE anything is rendered.
usage: python3 tools/lint_scenes.py src/project/<slug>      (exit code 1 if there are errors)

ERRORS (must be fixed):
  E1 sit-on-air      a POSES.sit pose with no SeatChair / SitMan nearby (people sitting on nothing)
  E2 shaking         line boil filter (#boil) or boil={>0} on characters (reads as "characters shaking")
  E3 hair-blob       ponytail / bun / curls on an ink-silhouette head (reads as a growth on the skull)
  E4 blurred-giant   a foreground Layer (p >= 1.2) with heavy blur that contains a character (unreadable blob over the shot)
WARNINGS (fix, or justify on the same line with  // lint-ok: <reason>):
  W1 dutch           camera roll r != 0 (tilted horizon "for beauty" confuses the viewer)
  W2 pop-in          `{t > N && <Element` — something appears on a hard frame; wrap it in <Appear> or fade its opacity
  W3 extreme-zoom    camera z >= 3 — check the face/action is not cut by the frame and the shot is still readable
  W4 bokeh           <Bokeh> — big blurred circles must never cover faces or the action
  W5 handheld        handheld(t, >= 3) — strong constant camera movement reads as shaking
  W6 lying           a character rotated by ±90 — check the body touches the ground (not floating)
  W7 detached-hand   a big hand / palm / finger shape drawn at a fixed position (not from handPos / BigPalm) — it must connect to an arm
"""
import re, sys, pathlib

root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "src/project")
files = sorted(p for p in root.rglob("*.tsx"))
errors, warns = [], []

def ok(line: str, code: str) -> bool:
    return "lint-ok" in line

for fp in files:
    lines = fp.read_text(encoding="utf8").splitlines()
    for i, L in enumerate(lines):
        n = i + 1
        where = f"{fp}:{n}"
        if L.strip().startswith(("//", "/*", "*")) and "POSES" not in L:
            continue
        # E1 sit without a seat within the same component (window of lines)
        if "POSES.sit(" in L and not ok(L, "E1"):
            win = "\n".join(lines[max(0, i - 30): i + 30])
            if not re.search(r"SeatChair|SitMan|seat-ok|Sofa|Bench|Stool", win):
                errors.append((where, "E1 sit-on-air", "POSES.sit without SeatChair/SitMan nearby — draw a real seat (SitMan or SeatChair)"))
        # E2 boil
        if re.search(r'filter="url\(#boil\)"', L) or re.search(r"boil=\{\s*[1-9]", L):
            errors.append((where, "E2 shaking", "line boil on a character/prop — remove it"))
        # E3 hair blobs
        if re.search(r'acc:\s*\[[^\]]*"(ponytail|bun|curls)"', L):
            errors.append((where, "E3 hair-blob", "ponytail/bun/curls on a silhouette head — use glasses/cap/beanie/clothes instead"))
        # E4 blurred giant foreground
        m = re.search(r"<Layer[^>]*p=\{(\d+(?:\.\d+)?)\}[^>]*blur=\{(\d+(?:\.\d+)?)\}", L) or re.search(r"<Layer[^>]*blur=\{(\d+(?:\.\d+)?)\}[^>]*p=\{(\d+(?:\.\d+)?)\}", L)
        if m:
            a, b = float(m.group(1)), float(m.group(2))
            p, blur = (a, b) if "p={" + m.group(1) in L.split("blur=")[0] else (b, a)
            if p >= 1.2 and blur >= 3 and re.search(r"HMan|CineMan", "\n".join(lines[i: i + 3])):
                errors.append((where, "E4 blurred-giant", "blurred foreground character over the shot — remove it or make it a readable over-the-shoulder"))
        if ok(L, "W"):
            continue
        # W1 dutch
        for r in re.findall(r"\br:\s*(-?\d+(?:\.\d+)?)", L):
            if abs(float(r)) > 0.01 and ("camKeys" in L or "cam" in L or "Cam" in L):
                warns.append((where, "W1 dutch", f"camera roll r={r}")); break
        # W2 pop-in
        if re.search(r"\{\s*t\s*[<>]=?\s*\d+(\.\d+)?\s*&&\s*(t\s*[<>]=?\s*\d+(\.\d+)?\s*&&\s*)?<(?!div|Appear)[A-Za-z]", L) and "opacity" not in L:
            warns.append((where, "W2 pop-in", "element appears on a hard frame — use <Appear> or fade its opacity"))
        # W3 extreme zoom
        for z in re.findall(r"\bz:\s*(\d+(?:\.\d+)?)", L):
            if float(z) >= 3.0:
                warns.append((where, "W3 extreme-zoom", f"z={z}")); break
        # W4 bokeh
        if "<Bokeh" in L:
            warns.append((where, "W4 bokeh", "make sure the circles are small and never over faces"))
        # W5 handheld
        for a in re.findall(r"handheld\(\s*t\s*,\s*(\d+(?:\.\d+)?)", L):
            if float(a) >= 3:
                warns.append((where, "W5 handheld", f"handheld amp {a}")); break
        # W6 lying
        if re.search(r"rotate\((-?90)\)", L) and re.search(r"HMan|CineMan", "\n".join(lines[i: i + 2])):
            warns.append((where, "W6 lying", "rotated character — check the body touches the ground"))
        # W7 big hand drawn by hand
        if re.search(r"(finger|palm|hand|fingers|Palm|Hand)", L) and re.search(r"<path d=\"M -?\d", L) and "handPos" not in "\n".join(lines[max(0, i - 6): i + 1]) and "BigPalm" not in L:
            warns.append((where, "W7 detached-hand", "hand/finger shape at a fixed position — anchor it to handPos/BigPalm or show the sleeve entering the frame"))

for w, c, msg in errors:
    print(f"ERROR   {c:18s} {w}  {msg}")
for w, c, msg in warns:
    print(f"warning {c:18s} {w}  {msg}")
print(f"\n{len(errors)} error(s), {len(warns)} warning(s). Errors block rendering; every warning needs a fix or a `// lint-ok: reason`.")
sys.exit(1 if errors else 0)
