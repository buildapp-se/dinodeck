# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "pillow"]
# ///
"""The brook and the log in Spring, painted with brush strokes in the colours of our own landscapes, with plants cut out of them.

    uv run tools/make-run-art.py

Writes public/img/brook-<period>.webp (seen from the lake in the painting down to the bottom edge) public/img/log.webp
public/img/insects.webp and public/img/puddle-<period>.webp.
"""
import math
import random
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

IMG = Path(__file__).parent.parent / "public" / "img"
# Tufts to cut out of each painting: left, top, right, bottom in parts of it.
TUFTS = {
    "cretaceous": [(0.0, 0.69, 0.09, 0.82), (0.84, 0.64, 0.98, 0.745), (0.0, 0.83, 0.18, 0.96)],
    "jurassic": [(0.0, 0.71, 0.075, 0.83), (0.0, 0.52, 0.155, 0.63), (0.93, 0.81, 1.0, 0.95)],
    "triassic": [(0.1, 0.29, 0.38, 0.42), (0.0, 0.66, 0.18, 0.71), (0.84, 0.75, 0.94, 0.82)],
}


def strokes(draw, rnd, points, width, colour, alpha, spread=14):
    """One dab of the brush: a bundle of hairs, each in its own shade, thick in the middle and thin at the ends."""
    hairs = max(3, int(width / 1.6))
    for i in range(hairs):
        off = (i / (hairs - 1) - 0.5) * width
        shade = rnd.randint(-spread, spread)
        c = tuple(max(0, min(255, v + shade)) for v in colour) + (int(alpha * rnd.uniform(0.55, 1)),)
        a, b = rnd.uniform(0, 0.16), rnd.uniform(0.84, 1)
        path = [(x + rnd.uniform(-0.5, 0.5), y + off * math.sin(math.pi * (0.12 + 0.76 * k / (len(points) - 1))) + rnd.uniform(-0.6, 0.6)) for k, (x, y) in enumerate(points) if a <= k / (len(points) - 1) <= b]
        if len(path) > 1:
            draw.line(path, fill=c, width=rnd.choice((1, 2, 2, 3)))


def arc(x, y, length, bend, n=9):
    return [(x - length / 2 + length * k / (n - 1), y + bend * math.sin(math.pi * k / (n - 1))) for k in range(n)]


def tufts(period, bare=False):
    """Plants and stones out of the painting, fading into the earth round them. `bare`: the green alone."""
    art = Image.open(IMG / f"bg-{period}.webp").convert("RGB")
    out = []
    for l, t, r, b in TUFTS[period]:
        cut = art.crop((round(l * art.width), round(t * art.height), round(r * art.width), round(b * art.height)))
        px = np.asarray(cut, dtype=float)
        h, w = px.shape[:2]
        yy, xx = np.mgrid[0:h, 0:w]
        alpha = 255 * np.clip(2.6 * (1 - np.hypot((xx - w / 2) / (w / 2), (yy - h / 2) / (h / 2))), 0, 1)
        if bare:
            alpha = np.minimum(alpha, np.clip((px[..., 1] - px[..., 0] * 0.84) * 16, 0, 255))
        mask = Image.fromarray(np.uint8(alpha))
        cut.putalpha(mask.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(0.7)) if bare else mask)
        out.append(cut)
    return out


def brook(period):
    rnd = random.Random(7)
    art = Image.open(IMG / f"bg-{period}.webp").convert("RGB")
    px = np.asarray(art)
    # Colours of the lake, and of the earth in front.
    lake = px[int(0.4 * art.height) : int(0.475 * art.height), int(0.3 * art.width) : int(0.72 * art.width)].reshape(-1, 3).astype(int)
    lake = lake[(lake[:, 2] > lake[:, 0] + 40) & (lake[:, 2] > lake[:, 1] - 4)]
    lake = lake[np.argsort(lake.sum(axis=1))]
    lake = np.array([part.mean(axis=0) for part in np.array_split(lake, 40)])  # smooth steps from dark to light
    earth = px[int(0.6 * art.height) : int(0.95 * art.height)].reshape(-1, 3).astype(int)
    earth = earth[earth[:, 0] > earth[:, 2] + 50]
    earth = earth[np.argsort(earth.sum(axis=1))]
    pick = lambda from_, a, b: tuple(int(v) for v in from_[min(len(from_) - 1, int(rnd.uniform(a, b) * len(from_)))])

    w, h = 1000, 640
    # Winds down from the lake. At 73 %, where the animal wades, it is as wide as RIVER_MS in src/run.ts.
    knots = [0, 6, 13, 21, 30, 40, 52, 64, 76, 88, 100]
    left = [44, 46, 52, 54, 47, 35, 27, 21, 12, 3, -5]
    right = [49, 53, 61, 66, 64, 60, 62, 71, 84, 95, 105]
    wob = lambda y, s: 5 * math.sin(y / 31 + s) * y / h + 3 * math.sin(y / 11 + 2 * s) * y / h
    smooth = lambda side: np.convolve(np.pad(np.interp(np.arange(h + 1) * 100 / h, knots, side), 24, mode="edge"), np.ones(49) / 49, mode="valid")
    lefts, rights = smooth(left), smooth(right)
    edge = lambda y: (lefts[int(y)] * w / 100 + wob(y, 0), rights[int(y)] * w / 100 + wob(y, 2))
    shape = lambda grow: [(edge(y)[0] - grow * (0.3 + y / h), y) for y in range(0, h + 1, 4)] + [(edge(y)[1] + grow * (0.3 + y / h), y) for y in range(h, -1, -4)]

    # The bank: wet dark earth, darker nearest the water.
    bank = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(bank, "RGBA")
    for y in range(0, h, 3):
        near = 0.3 + y / h
        for side in (0, 1):
            x = edge(y)[side]
            for _ in range(2):
                out = rnd.uniform(-2, 24) * near * (-1 if side == 0 else 1)
                strokes(d, rnd, arc(x + out, y + rnd.uniform(-3, 3), rnd.uniform(14, 46) * near, rnd.uniform(-2, 2)), 8 * near, pick(earth, 0.0, 0.3), 170)
    for y in range(6, h, 9):
        near = 0.3 + y / h
        for side in (0, 1):
            x = edge(y)[side] + rnd.uniform(14, 30) * near * (-1 if side == 0 else 1)
            strokes(d, rnd, arc(x, y, rnd.uniform(14, 40) * near, 1), 4 * near, pick(earth, 0.6, 0.95), 120)

    water = Image.new("RGB", (w, h), pick(lake, 0.45, 0.5))  # RGB: only there do strokes mix with what is under them
    d = ImageDraw.Draw(water, "RGBA")
    for i in range(1500):
        y = h * (i / 1500) ** 0.8
        near = 0.16 + y / h
        l, r = edge(y)
        x = rnd.uniform(l, r)
        mid = min(x - l, r - x) / max(1, (r - l) / 2)  # the sky lies in the middle, the banks are mirrored along the edges
        tone = 0.12 + 0.62 * mid ** 0.7 + 0.1 * math.sin(y / (16 + y / 14) + x / 130) + rnd.gauss(0, 0.05)
        strokes(d, rnd, arc(x, y, rnd.uniform(70, 190) * near, rnd.uniform(-4, 4) * near), 13 * near, pick(lake, *(max(0, min(0.97, tone)),) * 2), 150, 5)
    water = water.filter(ImageFilter.GaussianBlur(1.1))
    d = ImageDraw.Draw(water, "RGBA")
    for i in range(70):  # ripples: a dark line under a light one
        y = h * rnd.random() ** 0.75
        near = 0.16 + y / h
        l, r = edge(y)
        x = rnd.uniform(l + 0.14 * (r - l), r - 0.14 * (r - l))
        long, bend = rnd.uniform(40, 120) * near, rnd.choice((-4, 4)) * near
        strokes(d, rnd, arc(x, y + 4 * near, long, bend), 3 * near, pick(lake, 0.05, 0.25), 120, 4)
        strokes(d, rnd, arc(x, y, long, bend), 2.6 * near, tuple((int(v) + 2 * 244) // 3 for v in lake[-1]), 170, 4)
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).polygon(shape(0), fill=255)
    out = Image.alpha_composite(bank, Image.composite(water.convert("RGBA"), Image.new("RGBA", (w, h), (0, 0, 0, 0)), mask.filter(ImageFilter.GaussianBlur(1.5))))

    # Plants along the banks, smaller further off. The animal runs at 73 %: nothing stands just there.
    cuts = tufts(period)
    for y, side, size in [(0.16, 0, 90), (0.25, 1, 100), (0.38, 0, 140), (0.5, 1, 170), (0.95, 1, 260), (0.99, 0, 280)]:
        c = cuts[rnd.randrange(len(cuts))]
        c = c.resize((size, max(1, round(size * c.height / c.width * w / h * 0.72))), Image.LANCZOS)
        if rnd.random() < 0.5:
            c = c.transpose(Image.FLIP_LEFT_RIGHT)
        x = edge(min(h - 1, y * h))[side] + (-0.62 if side == 0 else -0.38) * c.width
        out.alpha_composite(c, (int(max(0, min(w - c.width, x))), int(max(0, min(h - c.height, y * h - c.height * 0.8)))))
    fade = np.asarray(out.getchannel("A"), dtype=float)
    fade[:18] *= np.linspace(0, 1, 18)[:, None]  # runs out of the lake, no edge
    out.putalpha(Image.fromarray(np.uint8(fade)))
    out.save(IMG / f"brook-{period}.webp", quality=74, alpha_quality=70)


def log():
    rnd = random.Random(3)
    k = 2
    w, h = 480 * k, 220 * k
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    top, bottom, l, r = 52 * k, 196 * k, 62 * k, 440 * k
    body = Image.new("RGB", (w, h), (84, 56, 34))
    d = ImageDraw.Draw(body, "RGBA")
    for _ in range(1900):  # bark: light from above, dark below
        y = rnd.uniform(top - 6, bottom + 6)
        v = (y - top) / (bottom - top)
        lit = 1.28 - 0.25 * abs(v - 0.2) - 0.85 * max(0, v - 0.2)
        base = rnd.choice(((132, 92, 58), (112, 76, 46), (150, 108, 70), (92, 62, 40)))
        strokes(d, rnd, arc(rnd.uniform(l, r), y, rnd.uniform(40, 190), rnd.uniform(-5, 5)), rnd.uniform(4, 11), tuple(int(c * lit) for c in base), 170)
    for _ in range(46):  # cracks
        y = rnd.uniform(top + 10, bottom - 8)
        strokes(d, rnd, arc(rnd.uniform(l + 40, r - 30), y, rnd.uniform(50, 200), rnd.uniform(-4, 4)), 3.5, (48, 31, 20), 190, 6)
    mask = Image.new("L", (w, h), 0)
    m = ImageDraw.Draw(mask)
    m.rectangle((l, top, r, bottom), fill=255)
    m.ellipse((l - 42 * k, top, l + 42 * k, bottom), fill=255)
    m.ellipse((r - 26 * k, top, r + 26 * k, bottom), fill=255)
    out.paste(body, (0, 0), mask.filter(ImageFilter.GaussianBlur(1.5)))
    # Long before people and saws: a broken end, pale wood with rings.
    face = Image.new("RGB", (w, h), (206, 164, 112))
    d = ImageDraw.Draw(face, "RGBA")
    cx, cy, rx, ry = l, (top + bottom) / 2, 40 * k, (bottom - top) / 2 - 3
    for i in range(260):
        q = math.sqrt(rnd.random())
        a = rnd.uniform(0, 2 * math.pi)
        c = rnd.choice(((222, 184, 132), (198, 152, 100), (178, 130, 82), (232, 200, 150)))
        pts = [(cx + q * rx * math.cos(a + t / 9), cy + q * ry * math.sin(a + t / 9)) for t in range(9)]
        strokes(d, rnd, pts, 7, c, 190, 9)
    for q in (0.24, 0.45, 0.66, 0.84):
        pts = [(cx + q * rx * math.cos(t / 20) + rnd.uniform(-1.5, 1.5), cy + q * ry * math.sin(t / 20) + rnd.uniform(-2, 2)) for t in range(127)]
        d.line(pts, fill=(140, 96, 58, 190), width=4)
    mask = Image.new("L", (w, h), 0)
    jag = [(cx + rx * (1 + rnd.uniform(-0.06, 0.05)) * math.cos(t / 12), cy + ry * (1 + rnd.uniform(-0.05, 0.02)) * math.sin(t / 12)) for t in range(76)]
    ImageDraw.Draw(mask).polygon(jag, fill=255)
    out.paste(face, (0, 0), mask.filter(ImageFilter.GaussianBlur(1.5)))
    # Moss and ferns on top, from the painting.
    cuts = tufts("jurassic", bare=True)
    for c, x, y, size in ((cuts[1], 270, -6, 250), (cuts[0], 170, -10, 130), (cuts[2], 380, 0, 100)):
        c = c.resize((size * k, round(size * k * c.height / c.width)), Image.LANCZOS)
        out.alpha_composite(c, (max(0, x * k - c.width // 2), max(0, y * k)))
    out.resize((w // k, h // k), Image.LANCZOS).save(IMG / "log.webp", quality=80)


def insects():
    """Five pairs of wings in a row, butterflies above dragonflies. The body is drawn in src/runView.ts."""
    rnd = random.Random(5)
    k, n = 3, 160  # drawn three times as large
    sheet = Image.new("RGBA", (5 * n, 2 * n), (0, 0, 0, 0))
    tints = [(226, 150, 38), (72, 138, 178), (196, 84, 48), (122, 146, 58), (168, 118, 168)]
    # Outline of the right wings, from the body and out.
    fly = [[(0, -2), (10, -24), (40, -56), (66, -58), (70, -40), (58, -14), (32, 2), (0, 4)], [(0, 2), (34, 4), (50, 18), (48, 40), (32, 56), (16, 40), (0, 12)]]
    dragon = [[(0, -14), (28, -38), (62, -46), (76, -36), (64, -20), (30, -11), (0, -7)], [(0, -5), (34, -8), (68, 2), (74, 18), (56, 24), (26, 12), (0, 3)]]
    for row, wings in enumerate((fly, dragon)):
        for col, tint in enumerate(tints):
            half = Image.new("RGBA", (n * k, n * k), (0, 0, 0, 0))
            for wing in wings[::-1]:
                pts = np.array(wing + wing[:1], dtype=float)
                for _ in range(3):  # rounded corners
                    a, b = pts[:-1], pts[1:]
                    pts = np.stack([0.75 * a + 0.25 * b, 0.25 * a + 0.75 * b], axis=1).reshape(-1, 2)
                    pts = np.vstack([pts, pts[:1]])
                pts = (pts + n / 2) * k
                art = Image.new("RGB", half.size, tuple(int(c * 0.9) for c in tint))
                d = ImageDraw.Draw(art, "RGBA")
                root = np.array([n / 2, n / 2 - (6 if row else 0)]) * k
                for _ in range(190):  # from the root and out: light in the middle, dark at the edge
                    tip = pts[rnd.randrange(len(pts))]
                    a = rnd.uniform(0, 0.8)
                    b = a + rnd.uniform(0.1, 0.25)
                    lit = (1.42 if row else 1.25) - 0.5 * a + rnd.uniform(-0.12, 0.12)
                    path = [tuple(root + (tip - root) * (a + (b - a) * t / 5)) for t in range(6)]
                    strokes(d, rnd, path, rnd.uniform(8, 20), tuple(min(255, int(c * lit + (70 if row else 14))) for c in tint), 170, 10)
                for t in range(0, len(pts), 5):  # veins
                    d.line([tuple(root), tuple(root + (pts[t] - root) * 0.96)], fill=(62, 40, 24, 120), width=3)
                edge = [tuple(p) for p in pts]
                d.line(edge, fill=(50, 32, 20, 235), width=10 if row else 24, joint="curve")
                if not row:
                    for t in range(3, len(pts), 5):
                        x, y = root + (pts[t] - root) * 0.93
                        d.ellipse((x - 5, y - 5, x + 5, y + 5), fill=(252, 240, 214, 220))
                mask = Image.new("L", half.size, 0)
                ImageDraw.Draw(mask).polygon(edge, fill=225 if row else 255)
                half.paste(art, (0, 0), mask)
            both = Image.alpha_composite(half.transpose(Image.FLIP_LEFT_RIGHT), half).resize((n, n), Image.LANCZOS)
            sheet.paste(both, (col * n, row * n))
    sheet.save(IMG / "insects.webp", quality=82)


def puddle(period, mud):
    rnd = random.Random(9)
    w, h = 640, 130
    cx, cy = w / 2, h / 2
    grow = lambda q: [(cx + q * (w / 2 - 14) * (1 + 0.05 * math.sin(3 * a) + 0.03 * math.sin(7 * a + 1)) * math.cos(a) * 0.93, cy + q * (h / 2 - 8) * (1 + 0.1 * math.sin(2 * a + 1) + 0.05 * math.sin(5 * a)) * math.sin(a) * 0.88) for a in (k * math.pi / 60 for k in range(120))]
    art = Image.new("RGB", (w, h), mud)
    d = ImageDraw.Draw(art, "RGBA")
    for _ in range(700):  # darkest at the far edge, the sky low in the middle
        x, y = rnd.uniform(0, w), rnd.uniform(0, h)
        lit = 0.72 + 0.4 * y / h + rnd.uniform(-0.1, 0.1)
        strokes(d, rnd, arc(x, y, rnd.uniform(40, 130), rnd.uniform(-2, 2)), rnd.uniform(4, 9), tuple(min(255, int(c * lit)) for c in mud), 150, 6)
    for _ in range(34):
        x, y = rnd.gauss(cx - 50, 110), rnd.gauss(h * 0.45, 12)
        strokes(d, rnd, arc(x, y, rnd.uniform(40, 130), rnd.choice((-2, 2))), rnd.uniform(2, 6), tuple((c + 2 * v) // 3 for c, v in zip(mud, (226, 226, 214))), 105, 6)
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    rim = Image.new("L", (w, h), 0)
    ImageDraw.Draw(rim).polygon(grow(1), fill=205)
    out.paste(Image.new("RGB", (w, h), tuple(int(c * 0.5) for c in mud)), (0, 0), rim.filter(ImageFilter.GaussianBlur(5)))
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).polygon(grow(0.93), fill=255)
    out.paste(art, (0, 0), mask.filter(ImageFilter.GaussianBlur(1.6)))
    out.save(IMG / f"puddle-{period}.webp", quality=76)


for p, mud in (("triassic", (134, 62, 34)), ("jurassic", (108, 72, 42)), ("cretaceous", (112, 92, 68))):
    puddle(p, mud)
for p in TUFTS:
    brook(p)
log()
insects()
