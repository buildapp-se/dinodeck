# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow", "numpy"]
# ///
"""The four colours that say most about each painting, for "what colour was it?" on the animal's page: src/swatches.ts.

    uv run tools/make-swatches.py
"""
import re
from pathlib import Path

import numpy as np
from PIL import Image, ImageCms

ROOT = Path(__file__).resolve().parent.parent
TO_LAB = ImageCms.buildTransform(ImageCms.createProfile("sRGB"), ImageCms.createProfile("LAB"), "RGB", "LAB")


def swatches(path: Path, want: int = 4) -> list[str]:
    im = Image.open(path).convert("RGBA").resize((225, 150))
    rgba = np.asarray(im)
    seen = rgba[..., 3] > 230
    rgb = rgba[seen][:, :3].astype(float)
    lab = np.asarray(ImageCms.applyTransform(im.convert("RGB"), TO_LAB)).astype(int)[seen].astype(float)
    lab[:, 1:] = (lab[:, 1:] + 128) % 256 - 128
    far = lab * [0.6, 1.6, 1.6]  # a red wattle counts for more than one more shade of brown
    rng = np.random.default_rng(1)
    at = far[rng.choice(len(far), 14, replace=False)]
    for _ in range(25):
        near = ((far[:, None] - at) ** 2).sum(2).argmin(1)
        at = np.array([far[near == k].mean(0) if (near == k).any() else at[k] for k in range(len(at))])
    share = np.bincount(near, minlength=len(at)) / len(near)
    light = at[:, 0] / 0.6
    ok = [k for k in np.argsort(-share) if share[k] > 0.012 and not (light[k] < 45 and share[k] < 0.15)]
    picked = [ok[0]]
    while len(picked) < want:  # big and unlike those already there
        picked.append(max((k for k in ok if k not in picked), key=lambda k: min(np.linalg.norm(at[k] - at[p]) for p in picked) * share[k] ** 0.35))
    picked.sort(key=lambda k: -share[k])
    return ["#%02x%02x%02x" % tuple(np.median(rgb[near == k], axis=0).astype(int)) for k in picked]


ids = re.findall(r"^    id: '([^']+)'", "".join((ROOT / "src" / f).read_text("utf8") for f in ("dinos.ts", "dinos-won.ts")), re.M)
rows = {i: swatches(ROOT / f"public/img/{i}.webp") for i in ids}
assert all(len(set(r)) == 4 for r in rows.values())
key = lambda i: f"'{i}'" if "-" in i else i
(ROOT / "src/swatches.ts").write_text(
    "/** Four colours out of each animal's painting, the biggest first. Made by tools/make-swatches.py. */\nexport const SWATCHES: Record<string, readonly string[]> = {\n"
    + "".join(f"  {key(i)}: [{', '.join(repr(c) for c in r)}],\n" for i, r in rows.items()) + "};\n", "utf8", newline="\n")
print(f"ok {len(rows)} animals")
