"""The painted pictures of the animal pages, and the lists of them in src/painted.ts.

    uv run --with pillow tools/make-pictures.py [folder of sources, default img-src]

side/<id>.png     -> public/img/side/<id>.webp    the animal from the side, cut out, exactly as wide as the animal was long
fact/<id>-<n>.png -> public/img/fact/<id>-<n>.webp  the picture beside fact n
ting/<name>.png    -> public/img/thing/<name>.webp  a thing a child knows, in the rows under the animal
How they were painted: BRIEF-side.md and BRIEF-fact.md beside the sources.
"""
import importlib.util, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image, ImageChops, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "img-src"
spec = importlib.util.spec_from_file_location("art", ROOT / "tools/convert-art.py")
art = importlib.util.module_from_spec(spec); spec.loader.exec_module(art)
HOLES: dict[str, list[tuple[int, int]]] = {}  # white that the body closes in, a pixel in the source

def save(im, out, top, qualities):
    out.parent.mkdir(parents=True, exist_ok=True)
    part = out.with_suffix(".part")  # a run that is stopped halfway leaves no broken picture
    for q in qualities:
        im.save(part, "WEBP", quality=q, method=6)
        if part.stat().st_size <= top: return part.replace(out)
    raise ValueError(f"{out.name}: {part.stat().st_size} bytes is over {top}")

def fresh(src, out): return out.exists() and out.stat().st_mtime > src.stat().st_mtime

def side(f):
    out = ROOT / f"public/img/side/{f.stem}.webp"
    if not fresh(f, out):
        im = art.cut_out(Image.open(f), HOLES.get(f.stem, []))
        im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 100 else 0).getbbox())
        im = im.resize((800, round(800 * im.height / im.width)), Image.Resampling.LANCZOS)
        covered = sum(im.getchannel("A").histogram()[129:]) / (im.width * im.height)
        if not 0.1 < covered < 0.9: raise ValueError(f"{f.stem}: {covered:.0%} of its box covered, look at the cut-out")
        save(im, out, 90_000, (82, 74, 66))
    w, h = Image.open(out).size
    return f.stem, round(h / w, 3)

def fact(f):
    out = ROOT / f"public/img/fact/{f.stem}.webp"
    if not fresh(f, out):
        im = Image.open(f).convert("RGB")
        w, h = im.size; cw, ch = (w, round(w / 1.4)) if w / h < 1.4 else (round(h * 1.4), h)
        im = im.crop(((w - cw) // 2, (h - ch) // 2, (w + cw) // 2, (h + ch) // 2)).resize((560, 400), Image.Resampling.LANCZOS)
        save(im, out, 50_000, (80, 72, 64, 56))
    return f.stem

def thing(f):
    """Cut out to its edges, and every gap that is paper white (between spokes, behind a handlebar) opened too."""
    out = ROOT / f"public/img/thing/{'child' if f.stem == 'child-of-eight' else f.stem}.webp"
    if not fresh(f, out):
        im = Image.open(f).convert("RGB")
        im.thumbnail((1300, 1300), Image.Resampling.LANCZOS)
        white = ImageChops.darker(ImageChops.darker(*im.split()[:2]), im.split()[2]).point(lambda v: 255 if v > 251 else 0).filter(ImageFilter.MinFilter(9))
        px = white.load()
        im = art.cut_out(im, [(x, y) for y in range(0, im.height, 6) for x in range(0, im.width, 6) if px[x, y]])
        im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 100 else 0).getbbox())
        im.thumbnail((420, 420) if f.stem.startswith("food-") else (900, 700), Image.Resampling.LANCZOS)
        save(im, out, 90_000, (82, 74, 66))

def main():
    with ProcessPoolExecutor(4) as pool:  # only what is new or repainted is made again
        sides = dict(pool.map(side, sorted((SRC / "side").glob("*.png"))))
        list(pool.map(thing, sorted((SRC / "ting").glob("*.png"))))
        facts = list(pool.map(fact, sorted((SRC / "fact").glob("*.png"))))
    q = lambda s: "'" + s + "'"
    (ROOT / "src/painted.ts").write_text(
        "// Written by tools/make-pictures.py.\n\n/** Painted from the side: height as a share of length. */\nexport const PAINTED_SIDES: Readonly<Record<string, number>> = {\n"
        + "".join(f"  {q(k)}: {v},\n" for k, v in sides.items()) + "};\n\n/** Facts with a painted picture: <id>-<number>. */\nexport const PAINTED_FACTS: ReadonlySet<string> = new Set([\n"
        + "".join(f"  {q(k)},\n" for k in facts) + "]);\n", "utf8", newline="\n")
    print(f"{len(sides)} from the side, {len(facts)} facts, ok")

if __name__ == "__main__": main()
