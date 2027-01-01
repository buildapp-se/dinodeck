# /// script
# dependencies = ["pillow", "numpy", "scipy"]
# ///
"""Print-size line art for the colouring book, from the original line drawings.

img-src/line/<id>.png (main checkout, not in git) -> book/out/line/<id>.png (4800 px, pure black and white, 457 dpi at 10.5 inches)
public/img/line/<id>.webp                         -> book/out/shape/<id>.png (filled silhouette, for the size comparison)
                                                     book/out/outline/<id>.png (outer contour only, an empty animal to fill in)
                                                     book/out/small/<id>.png (2400 px, thicker lines, for pictures under 120 mm wide)
The app's own webp files are not the source: they were thickened for the screen, which closes eyes, teeth and
claws and leaves stair steps that show on paper.
Run with: uv run book/make-lines.py [id ...]
Exits with an error if a drawing has lines under 0.3 mm, or an outline that differs from the app's.
"""
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
# img-src/ lies only in the main checkout, which a worktree finds through the shared .git.
MAIN = Path(subprocess.check_output(["git", "rev-parse", "--path-format=absolute", "--git-common-dir"], cwd=ROOT, text=True).strip()).parent
SRC, APP, OUT = MAIN / "img-src/line", ROOT / "public/img/line", ROOT / "book/out"
LONGEST = 4800
DPI = LONGEST / 10.5  # the longest side never prints longer than the writing area of the page
THIN = 0.3 / 25.4 * DPI  # KDP's thinnest line, in pixels
DUST = round((0.5 / 25.4 * DPI) ** 2)  # specks under half a millimetre square print as dirt


def box(mask: np.ndarray) -> tuple[slice, slice]:
    return ndimage.find_objects(mask.astype(int))[0]


def enlarge(grey: Image.Image) -> np.ndarray:
    """True where there is ink, cropped to the animal."""
    rough = drop_specks(np.asarray(grey) < 128, 30)[0]
    rows, cols = box(rough)
    grey = grey.crop((cols.start - 4, rows.start - 4, cols.stop + 4, rows.stop + 4))
    scale = LONGEST / max(rows.stop - rows.start, cols.stop - cols.start)
    big = grey.resize((round(grey.width * scale), round(grey.height * scale)), Image.Resampling.BICUBIC)
    ink, _ = drop_specks(np.asarray(big.filter(ImageFilter.GaussianBlur(3))) < 140, DUST)
    ink = ~drop_specks(~ink, DUST)[0]  # pinholes of paper inside a line
    return ink[box(ink)]


def drop_specks(mask: np.ndarray, least: int) -> tuple[np.ndarray, int]:
    label, n = ndimage.label(mask, np.ones((3, 3)))
    size = np.bincount(label.ravel())
    return mask & (size >= least)[label], int((size < least).sum())


def main() -> int:
    ids = sys.argv[1:] or sorted(re.findall(r"^    id: '([a-z-]+)'", "".join((ROOT / f"src/{f}.ts").read_text("utf8") for f in ("dinos", "dinos-won")), re.M))
    for d in ("line", "small", "shape", "outline"):
        (OUT / d).mkdir(parents=True, exist_ok=True)
    bad = 0
    for name in ids:
        # An original may touch the edge of its canvas: paper all round before cropping.
        raw = Image.open(SRC / f"{name}.png").convert("L")
        page = Image.new("L", (raw.width + 20, raw.height + 20), 255)
        page.paste(raw, (10, 10))
        ink = enlarge(page)
        Image.fromarray(~ink).save(OUT / f"line/{name}.png", dpi=(DPI, DPI))
        bold = Image.fromarray(ndimage.distance_transform_edt(~np.pad(ink, 8)) > 7)
        bold.convert("L").resize((bold.width // 2, bold.height // 2), Image.Resampling.BOX).point(lambda v: 255 * (v > 127), "1").save(OUT / f"small/{name}.png")
        # Silhouette: the app drawing's own see-through outside.
        alpha = Image.open(APP / f"{name}.webp").getchannel("A")
        Image.merge("LA", (Image.new("L", alpha.size, 0), alpha)).save(OUT / f"shape/{name}.png")
        # Width of every stroke at its middle: the ridge of the distance map, doubled.
        dist = ndimage.distance_transform_edt(ink)
        ridge = ink & (dist == ndimage.maximum_filter(dist, 5))
        widths = 2 * dist[ridge]
        thin = float((widths < THIN).mean())
        # Same animal as in the app: the filled outlines cover each other. A gap in the outline would empty the body.
        whole = np.pad(ndimage.binary_fill_holes(ink), 1)
        rim = whole & (ndimage.distance_transform_edt(whole) <= 1.1 / 25.4 * DPI)
        Image.fromarray(~rim[1:-1, 1:-1]).save(OUT / f"outline/{name}.png", dpi=(DPI, DPI))
        body = np.asarray(Image.fromarray(whole[1:-1, 1:-1]).convert("L").resize(alpha.size)) > 127
        same = (body & (np.asarray(alpha) > 127)).sum() / (body | (np.asarray(alpha) > 127)).sum()
        problem = f"{thin:.1%} of the lines under 0.3 mm" if thin > 0.02 else f"outline matches the app's to {same:.0%}" if same < 0.93 else None
        bad += problem is not None
        print(f"{'FAIL' if problem else 'ok  '} {name}: p1 line {np.percentile(widths, 1) / DPI * 25.4:.2f} mm, thin {thin:.1%}, outline {same:.1%}{', ' + problem if problem else ''}", flush=True)
    print(f"{len(ids)} drawings, {bad} failed")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
