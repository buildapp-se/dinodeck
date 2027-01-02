"""The painted pictures of the animal pages, and the lists of them in src/painted.ts.

    uv run --with pillow tools/make-pictures.py [folder of sources, default img-src]

side/<id>.png     -> public/img/side/<id>.webp    the animal from the side, cut out, exactly as wide as the animal was long
fact/<id>-<n>.png -> public/img/fact/<id>-<n>.webp  the picture beside fact n
How they were painted: BRIEF-side.md and BRIEF-fact.md beside the sources.
"""
import importlib.util, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "img-src"
spec = importlib.util.spec_from_file_location("art", ROOT / "tools/convert-art.py")
art = importlib.util.module_from_spec(spec); spec.loader.exec_module(art)
HOLES: dict[str, list[tuple[int, int]]] = {}  # white that the body closes in, a pixel in the source

def save(im, out, top, qualities):
    out.parent.mkdir(parents=True, exist_ok=True)
    for q in qualities:
        im.save(out, "WEBP", quality=q, method=6)
        if out.stat().st_size <= top: return
    sys.exit(f"{out.name}: {out.stat().st_size} bytes is over {top}")

sides = {}
for f in sorted((SRC / "side").glob("*.png")):
    im = art.cut_out(Image.open(f), HOLES.get(f.stem, []))
    im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 100 else 0).getbbox())
    im = im.resize((800, round(800 * im.height / im.width)), Image.Resampling.LANCZOS)
    covered = sum(im.getchannel("A").histogram()[129:]) / (im.width * im.height)
    if not 0.1 < covered < 0.9: sys.exit(f"{f.stem}: {covered:.0%} of its box covered, look at the cut-out")
    save(im, ROOT / f"public/img/side/{f.stem}.webp", 90_000, (82, 74, 66))
    sides[f.stem] = round(im.height / im.width, 3)
facts = []
for f in sorted((SRC / "fact").glob("*.png")):
    im = Image.open(f).convert("RGB")
    w, h = im.size; cw, ch = (w, round(w / 1.4)) if w / h < 1.4 else (round(h * 1.4), h)
    im = im.crop(((w - cw) // 2, (h - ch) // 2, (w + cw) // 2, (h + ch) // 2)).resize((560, 400), Image.Resampling.LANCZOS)
    save(im, ROOT / f"public/img/fact/{f.stem}.webp", 50_000, (80, 72, 64, 56))
    facts.append(f.stem)
q = lambda s: "'" + s + "'"
(ROOT / "src/painted.ts").write_text(
    "// Written by tools/make-pictures.py.\n\n/** Painted from the side: height as a share of length. */\nexport const PAINTED_SIDES: Readonly<Record<string, number>> = {\n"
    + "".join(f"  {q(k)}: {v},\n" for k, v in sides.items()) + "};\n\n/** Facts with a painted picture: <id>-<number>. */\nexport const PAINTED_FACTS: ReadonlySet<string> = new Set([\n"
    + "".join(f"  {q(k)},\n" for k in facts) + "]);\n", "utf8", newline="\n")
print(f"{len(sides)} from the side, {len(facts)} facts, ok")
