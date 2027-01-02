# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "pillow"]
# ///
"""The joins between a landscape and the next stretch of it in Spring (src/runView.ts). Run: uv run tools/make-seams.py

bg-<period>.webp and bg-<period>-2.webp lie in turns, each OVER of its width over the one before it. Where they overlap, the picture is cut along the path where the two
differ the least, round trees and stones, and public/img/seam-<name>.webp is the cut as transparency, for the left edge of bg-<name>.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

IMG = Path(__file__).parent.parent / "public" / "img"
OVER = 0.3  # the same number as --over in style.css
# Where the same trees stand near each other in both pictures the cheapest cut takes a crown from one and no trunk from the other: above the ground it goes between them, from here to here in the overlap.
BETWEEN = {"jurassic-2": (0.69, 0.8)}


def seam(before: str, name: str) -> tuple[Image.Image, Image.Image]:
    h = 500
    first, small = (Image.open(IMG / f"bg-{n}.webp").convert("RGB").resize((round(1.5 * h), h)) for n in (before, name))
    px, under = np.asarray(small, dtype=float), np.asarray(first, dtype=float)
    over = round(small.width * OVER)
    diff = np.abs(under[:, -over:] - px[:, :over]).sum(axis=2)
    diff = np.asarray(Image.fromarray(np.uint8(np.clip(diff / 3, 0, 255))).filter(ImageFilter.BoxBlur(2)), dtype=float) ** 2 + 30
    diff[:, :12] = diff[:, -12:] = 1e6
    if name in BETWEEN:
        a, b = (round(share * over) for share in BETWEEN[name])
        diff[: round(0.47 * h), :a] = diff[: round(0.47 * h), b:] = 1e6
    reach = 3
    cost, came = diff.copy(), np.zeros((h, over), dtype=int)
    for y in range(1, h):
        around = np.stack([np.pad(cost[y - 1], reach, constant_values=1e12)[reach + d : reach + d + over] for d in range(-reach, reach + 1)])
        came[y] = around.argmin(axis=0) - reach
        cost[y] += around.min(axis=0)
    x = int(cost[-1].argmin())
    mask = np.zeros((h, over), dtype=np.uint8)
    for y in range(h - 1, -1, -1):
        mask[y, x:] = 255
        x = min(over - 1, max(0, x + came[y, x]))
    alpha = Image.fromarray(mask).filter(ImageFilter.GaussianBlur(1.6))
    cut = Image.new("RGBA", alpha.size, (0, 0, 0, 0))
    cut.putalpha(alpha)
    # To look at: the two of them in a row.
    row = Image.new("RGB", (small.width * 2 - over, h))
    row.paste(first, (0, 0))
    full_mask = Image.new("L", small.size, 255)
    full_mask.paste(alpha, (0, 0))
    row.paste(small, (small.width - over, 0), full_mask)
    return cut, row


if __name__ == "__main__":
    rows = []
    for period in ("triassic", "jurassic", "cretaceous"):
        for before, name in ((f"{period}-2", period), (period, f"{period}-2")):
            cut, row = seam(before, name)
            cut.save(IMG / f"seam-{name}.webp", quality=60, alpha_quality=80)
            rows.append(row)
    if len(sys.argv) > 1:  # a picture of the result, for the eye
        sheet = Image.new("RGB", (rows[0].width, sum(r.height for r in rows)))
        for i, r in enumerate(rows):
            sheet.paste(r, (0, i * r.height))
        sheet.save(sys.argv[1])
