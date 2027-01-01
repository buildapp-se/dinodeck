# /// script
# dependencies = ["pillow", "numpy", "scipy"]
# ///
"""Contact sheets of book/out/line/ for looking: whole drawings, and the three busiest 39 mm squares of each
(claws, teeth) plus the pupil, at the pixels that print. Run with: uv run book/contact-sheets.py <folder for the sheets>"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

LINE, OUT = Path(__file__).resolve().parent / "out/line", Path(sys.argv[1])
WIN, CELL, GRID = 700, 400, 5


def sheet(cells: list[tuple[str, Image.Image]], stem: str) -> None:
    for page in range(0, len(cells), GRID * GRID):
        out = Image.new("L", (CELL * GRID, CELL * GRID), 255)
        draw = ImageDraw.Draw(out)
        for i, (label, im) in enumerate(cells[page : page + GRID * GRID]):
            x, y = i % GRID * CELL, i // GRID * CELL
            im = im.convert("L")
            im.thumbnail((CELL - 8, CELL - 26))
            out.paste(im, (x + 4, y + 22))
            draw.text((x + 6, y + 4), label, fill=0, font_size=15)
            draw.rectangle((x, y, x + CELL, y + CELL), outline=160)
        out.save(OUT / f"{stem}-{page // GRID**2 + 1}.png")


whole, close = [], []
for path in sorted(LINE.glob("*.png")):
    im = Image.open(path)
    whole.append((path.stem, im.copy()))
    small = np.asarray(im.convert("L").resize((im.width // 8, im.height // 8), Image.Resampling.BOX)).astype(float)
    # Edge length, not ink: a solid black patch is not detail.
    busy = ndimage.uniform_filter(np.hypot(*np.gradient(small)), WIN // 8, mode="constant")
    for n in range(4):
        y, x = np.unravel_index(busy.argmax(), busy.shape)
        if n == 3:  # every animal faces left, and the pupil is the largest loose round blob of ink in that half
            label, _ = ndimage.label(small[:, : small.shape[1] // 2] < 128)
            def roundness(i: int, s: tuple[slice, slice]) -> float:
                h, w = s[0].stop - s[0].start, s[1].stop - s[1].start
                area = (label[s] == i).sum()
                return area if area > 0.6 * h * w and 0.6 < h / w < 1.7 else 0
            s = max(enumerate(ndimage.find_objects(label), 1), key=lambda o: roundness(*o))[1]
            y, x = (s[0].start + s[0].stop) // 2, (s[1].start + s[1].stop) // 2
        left, top = (max(0, min(v * 8 - WIN // 2, size - WIN)) for v, size in ((x, im.width), (y, im.height)))
        close.append((f"{path.stem} {n + 1}", im.crop((left, top, left + WIN, top + WIN))))
        r = WIN // 9
        busy[max(0, y - r) : y + r, max(0, x - r) : x + r] = 0
sheet(whole, "whole")
sheet(close, "close")
