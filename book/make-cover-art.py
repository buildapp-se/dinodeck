# /// script
# dependencies = ["pillow", "numpy"]
# ///
"""Cover picture: the line drawing of T. rex, half coloured in. The colour is the app's painting, let through by crayon strokes.

book/out/line/ + public/img/tyrannosaurus-rex.webp -> book/out/cover-art.png, 300 dpi at 203 mm wide.
Run with: uv run book/make-cover-art.py (book/build.mjs does)
"""
import random
import subprocess
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
MAIN = Path(subprocess.check_output(["git", "rev-parse", "--path-format=absolute", "--git-common-dir"], cwd=ROOT, text=True).strip()).parent
ID = "tyrannosaurus-rex"
WIDTH = round(203 / 25.4 * 300)

line = Image.open(ROOT / f"book/out/line/{ID}.png").convert("L")
size = (WIDTH, round(line.height * WIDTH / line.width))
line = line.resize(size, Image.Resampling.LANCZOS)
body = Image.open(ROOT / f"book/out/shape/{ID}.png").getchannel("A").resize(size, Image.Resampling.LANCZOS)

# shortcut: the painting is 1254 px, about 150 dpi here. A larger painting when the real cover is made.
paint = Image.open(MAIN / f"img-src/{ID}.png").convert("RGB")
ink = ImageChops.difference(paint, Image.new("RGB", paint.size, paint.getpixel((2, 2)))).convert("L").point(lambda v: 255 * (v > 40)).filter(ImageFilter.MedianFilter(5))
paint = paint.crop(ink.getbbox()).resize(size, Image.Resampling.LANCZOS)

# Crayon strokes from the head towards the tail. They stop where the child takes over, each at its own length.
random.seed(7)
strokes = Image.new("L", size, 0)
draw = ImageDraw.Draw(strokes)
step = size[1] // 22
draw.rectangle((0, 0, size[0] * 0.42, size[1]), fill=255)
for row in range(-2, 36):
    y = row * step
    end = size[0] * (0.53 + random.uniform(-0.09, 0.08))
    tip = y - end * 0.3
    if tip > size[1] * 0.68:  # below the belly: stop between the legs, or the far foot gets a stray blot
        end = size[0] * 0.43
    draw.line([(-step, y), (end, tip)], fill=255, width=round(step * random.uniform(1.1, 1.5)))
    draw.ellipse([end - step * 0.56, tip - step * 0.56, end + step * 0.56, tip + step * 0.56], fill=255)
strokes = strokes.filter(ImageFilter.GaussianBlur(1.5))

art = Image.composite(paint, Image.new("RGB", size, "white"), strokes)
art = Image.composite(art, Image.new("RGB", size, "black"), line)
art.putalpha(body)
art.save(ROOT / "book/out/cover-art.png", dpi=(300, 300))
