# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "pillow"]
# ///
"""The joins between two copies of a landscape in Spring (src/runView.ts). Run: uv run tools/make-seams.py

Each copy lies OVER of its width over the one before it. Where they overlap, the picture is cut along the path where the two
differ the least, round trees and stones, and public/img/seam-<period>.webp is the cut as transparency.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

IMG = Path(__file__).parent.parent / "public" / "img"
OVER = 0.3  # the same number as --over in style.css


def seam(period: str) -> tuple[Image.Image, Image.Image]:
    full = Image.open(IMG / f"bg-{period}.webp").convert("RGB")
    h = 500
    small = full.resize((round(full.width * h / full.height), h))
    px = np.asarray(small, dtype=float)
    over = round(small.width * OVER)
    diff = np.abs(px[:, -over:] - px[:, :over]).sum(axis=2)
    diff = np.asarray(Image.fromarray(np.uint8(np.clip(diff / 3, 0, 255))).filter(ImageFilter.BoxBlur(2)), dtype=float) ** 2 + 30
    diff[:, :12] = diff[:, -12:] = 1e6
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
    # To look at: three copies in a row.
    row = Image.new("RGB", (small.width * 2 - over, h))
    row.paste(small, (0, 0))
    full_mask = Image.new("L", small.size, 255)
    full_mask.paste(alpha, (0, 0))
    row.paste(small, (small.width - over, 0), full_mask)
    return cut, row


if __name__ == "__main__":
    rows = []
    for period in ("triassic", "jurassic", "cretaceous"):
        cut, row = seam(period)
        cut.save(IMG / f"seam-{period}.webp", quality=60, alpha_quality=80)
        rows.append(row)
    if len(sys.argv) > 1:  # a picture of the result, for the eye
        sheet = Image.new("RGB", (rows[0].width, sum(r.height for r in rows)))
        for i, r in enumerate(rows):
            sheet.paste(r, (0, i * r.height))
        sheet.save(sys.argv[1])
