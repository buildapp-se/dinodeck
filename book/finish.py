# /// script
# dependencies = ["pymupdf", "numpy", "scipy"]
# ///
"""Home version on A4, and the checks for both PDFs. Called by book/build.mjs.

Run with: uv run book/finish.py <folder for the finished PDFs> <interior pages>
Exits with an error if a page count, page size, font, picture resolution, colour, margin or line width is wrong.
"""
import sys
from pathlib import Path

import numpy as np
import pymupdf
from scipy import ndimage

OUT, DEST, PAGES = Path(__file__).resolve().parent / "out", Path(sys.argv[1]), int(sys.argv[2])
MM = 72 / 25.4
TRIM, A4 = (215.9, 279.4), (210, 297)
SPINE, OUTSIDE = 9.6, 6.4  # KDP, 24 to 150 pages, no bleed
bad: list[str] = []


def check(ok: bool, what: str) -> None:
    if not ok:
        bad.append(what)


def inspect(doc: pymupdf.Document, name: str, size: tuple[float, float]) -> float:
    """Page sizes and fonts. Returns the lowest resolution of a picture."""
    lowest = 9999.0
    for n, page in enumerate(doc, 1):
        check(all(abs(a / MM - b) < 0.2 for a, b in zip(page.rect[2:], size)), f"{name} p{n}: {page.rect.width / MM:.1f} x {page.rect.height / MM:.1f} mm")
        for xref, ext, kind, base, *_ in page.get_fonts(full=True):
            check(ext != "n/a" and "Andika" in base, f"{name} p{n}: font {base} ({kind}) not embedded Andika")
        for im in page.get_image_info(xrefs=True):
            # From the matrix, so a turned picture is measured along its own sides.
            a, b, c, d, *_ = im["transform"]
            dpi = min(im["width"] / (np.hypot(a, b) / 72), im["height"] / (np.hypot(c, d) / 72))
            lowest = min(lowest, dpi)
            check(dpi >= 299.5, f"{name} p{n}: picture at {dpi:.0f} dpi")
    return lowest


interior, cover = pymupdf.open(OUT / "interior.pdf"), pymupdf.open(OUT / "cover.pdf")
check(len(interior) == PAGES, f"interior: {len(interior)} pages, not {PAGES}")
check(len(cover) == 1, f"cover: {len(cover)} pages")
dpi = inspect(interior, "interior", TRIM)
inspect(cover, "cover", TRIM)

DPI = 200
tight = 99.0
for n, page in enumerate(interior, 1):
    px = page.get_pixmap(dpi=DPI)
    rgb = np.frombuffer(px.samples, np.uint8).reshape(px.h, px.w, 3).astype(int)
    check(np.ptp(rgb, axis=2).max() < 3, f"interior p{n}: colour in a black and white book")
    rows, cols = np.where(rgb.min(axis=2) < 250)
    check(rows.size > 0, f"interior p{n}: empty")
    k = 25.4 / DPI
    left, right, top, bottom = cols.min() * k, (px.w - 1 - cols.max()) * k, rows.min() * k, (px.h - 1 - rows.max()) * k
    spine, outer = (left, right) if n % 2 else (right, left)
    tight = min(tight, spine - SPINE, outer - OUTSIDE, top - OUTSIDE, bottom - OUTSIDE)
    check(spine >= SPINE and min(outer, top, bottom) >= OUTSIDE, f"interior p{n}: ink at spine {spine:.1f}, outside {outer:.1f}, top {top:.1f}, bottom {bottom:.1f} mm")

# KDP's thinnest line is 0.3 mm. Strokes taper to a point, so a small share of every page is thinner.
FINE = 600
thinnest = 0.0
for n, page in enumerate(interior, 1):
    px = page.get_pixmap(dpi=FINE, colorspace=pymupdf.csGRAY)
    dist = ndimage.distance_transform_edt(np.frombuffer(px.samples, np.uint8).reshape(px.h, px.w) < 128)
    width = 2 * dist[(dist > 0) & (dist == ndimage.maximum_filter(dist, 5))] / FINE * 25.4
    share = float((width < 0.3).mean())
    thinnest = max(thinnest, share)
    check(share < 0.05, f"interior p{n}: {share:.0%} of the lines under 0.3 mm")

home = pymupdf.open()
# The blank page is the inside of the cover: printed on both sides, every spread then lies open as in the book.
for source, n in [(cover, 0), (None, 0), *((interior, i) for i in range(len(interior)))]:
    page = home.new_page(width=A4[0] * MM, height=A4[1] * MM)
    if source:
        page.show_pdf_page(page.rect, source, n)
home.set_metadata({"title": interior.metadata["title"]})
DEST.mkdir(parents=True, exist_ok=True)
home.save(DEST / "malarbok-hemma-a4.pdf", garbage=4, deflate=True)
interior.save(DEST / "malarbok-inlaga-kdp.pdf", garbage=4, deflate=True)

home = pymupdf.open(DEST / "malarbok-hemma-a4.pdf")
check(len(home) == PAGES + 2, f"home: {len(home)} pages")
inspect(home, "home", A4)
for f in ("malarbok-inlaga-kdp.pdf", "malarbok-hemma-a4.pdf"):
    print(f"{DEST / f}: {len(pymupdf.open(DEST / f))} pages, {(DEST / f).stat().st_size / 1e6:.1f} MB")
print(f"lowest picture resolution inside: {dpi:.0f} dpi; closest ink to a margin: {tight:.1f} mm to spare; at most {thinnest:.1%} of a page's lines under 0.3 mm")
print("\n".join(f"FAIL {b}" for b in bad) if bad else "all checks passed")
sys.exit(1 if bad else 0)
