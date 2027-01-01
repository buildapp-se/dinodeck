"""The "look closer" picture on each animal's page: a square of its own painting, cut from the largest source there is.

    uv run --with pillow --with numpy tools/make-closeups.py <img-src folder> [id ...]

<img-src>/<id>.png -> public/img/close/<id>.webp (transparent, at most 440 px). The outline comes from public/img/<id>.webp,
whose background is already gone. Where to cut was chosen by eye: middle x, middle y and half the side, as shares of that picture.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1])
CUT = {
    'tyrannosaurus-rex': (0.113, 0.229, 0.137),
    'triceratops': (0.236, 0.246, 0.225),
    'stegosaurus': (0.452, 0.221, 0.179),
    'brachiosaurus': (0.090, 0.092, 0.131),
    'velociraptor': (0.237, 0.887, 0.111),
    'diplodocus': (0.884, 0.301, 0.123),
    'ankylosaurus': (0.884, 0.161, 0.116),
    'pteranodon': (0.329, 0.246, 0.249),
    'spinosaurus': (0.502, 0.221, 0.192),
    'allosaurus': (0.106, 0.135, 0.123),
    'giganotosaurus': (0.123, 0.139, 0.130),
    'carnotaurus': (0.096, 0.133, 0.126),
    'dilophosaurus': (0.126, 0.144, 0.126),
    'deinonychus': (0.219, 0.862, 0.115),
    'compsognathus': (0.098, 0.092, 0.112),
    'gallimimus': (0.114, 0.087, 0.123),
    'oviraptor': (0.109, 0.159, 0.149),
    'therizinosaurus': (0.147, 0.631, 0.180),
    'archaeopteryx': (0.135, 0.579, 0.172),
    'microraptor': (0.533, 0.656, 0.242),
    'argentinosaurus': (0.385, 0.451, 0.280),
    'apatosaurus': (0.175, 0.295, 0.199),
    'iguanodon': (0.219, 0.738, 0.086),
    'parasaurolophus': (0.205, 0.169, 0.212),
    'maiasaura': (0.096, 0.137, 0.130),
    'pachycephalosaurus': (0.151, 0.144, 0.155),
    'protoceratops': (0.214, 0.272, 0.229),
    'plateosaurus': (0.136, 0.195, 0.188),
    'mosasaurus': (0.123, 0.191, 0.144),
    'plesiosaurus': (0.593, 0.785, 0.196),
    'coelophysis': (0.089, 0.085, 0.096),
    'herrerasaurus': (0.277, 0.523, 0.116),
    'eoraptor': (0.277, 0.537, 0.103),
    'ceratosaurus': (0.106, 0.151, 0.130),
    'kentrosaurus': (0.808, 0.225, 0.199),
    'ichthyosaurus': (0.175, 0.379, 0.137),
    'baryonyx': (0.277, 0.596, 0.110),
    'styracosaurus': (0.287, 0.272, 0.222),
    'edmontosaurus': (0.089, 0.163, 0.116),
    'quetzalcoatlus': (0.276, 0.128, 0.271),
    'shonisaurus': (0.534, 0.578, 0.205),
    'cryolophosaurus': (0.125, 0.118, 0.133),
    'anurognathus': (0.221, 0.426, 0.174),
    'liopleurodon': (0.175, 0.203, 0.171),
    'amargasaurus': (0.226, 0.244, 0.199),
    'ouranosaurus': (0.488, 0.236, 0.215),
    'deinocheirus': (0.203, 0.708, 0.199),
    'psittacosaurus': (0.757, 0.255, 0.188),
    'borealopelta': (0.329, 0.212, 0.199),
    'corythosaurus': (0.130, 0.190, 0.137),
    'tanystropheus': (0.260, 0.301, 0.199),
    'cartorhynchus': (0.397, 0.702, 0.171),
    'heterodontosaurus': (0.048, 0.145, 0.089),
    'scelidosaurus': (0.466, 0.227, 0.199),
    'shunosaurus': (0.918, 0.198, 0.096),
    'miragaia': (0.158, 0.234, 0.178),
    'monolophosaurus': (0.130, 0.158, 0.144),
    'yi-qi': (0.750, 0.451, 0.230),
    'epidexipteryx': (0.800, 0.246, 0.220),
    'kunpengopterus': (0.291, 0.738, 0.080),
    'pachyrhinosaurus': (0.108, 0.349, 0.167),
    'archelon': (0.123, 0.300, 0.130),
    'einiosaurus': (0.099, 0.313, 0.152),
    'kosmoceratops': (0.257, 0.246, 0.235),
    'pterodaustro': (0.167, 0.118, 0.182),
    'nyctosaurus': (0.442, 0.272, 0.212),
    'caudipteryx': (0.850, 0.323, 0.198),
    'mononykus': (0.234, 0.492, 0.107),
    'hesperornis': (0.772, 0.836, 0.147),
    'jakapil': (0.449, 0.360, 0.199),
}


def body(src):
    """The box around the animal in the source, which has a white or a transparent background."""
    on = np.array(src.getchannel('A')) > 128 if src.mode == 'RGBA' else np.array(src.convert('L')) < 246
    rows, cols = np.where(on.sum(1) > 3)[0], np.where(on.sum(0) > 3)[0]
    return cols[0], rows[0], cols[-1] + 1, rows[-1] + 1


out = ROOT / 'public/img/close'
out.mkdir(parents=True, exist_ok=True)
total = 0
for id in sys.argv[2:] or CUT:
    fx, fy, fr = CUT[id]
    small = Image.open(ROOT / f'public/img/{id}.webp').convert('RGBA')
    src = Image.open(SRC / f'{id}.png')
    a, b = small.getchannel('A').getbbox(), body(src)
    zx, zy = (b[2] - b[0]) / (a[2] - a[0]), (b[3] - b[1]) / (a[3] - a[1])
    if abs(zx / zy - 1) > 0.03: sys.exit(f'{id}: the source is not the picture in the app')
    mask = small.getchannel('A').resize((round(small.width * zx), round(small.height * zy)), Image.LANCZOS)
    x, y = round(b[0] - a[0] * zx), round(b[1] - a[1] * zy)
    cut = src.convert('RGBA').crop((x, y, x + mask.width, y + mask.height))
    cut.putalpha(ImageChops.multiply(mask, cut.getchannel('A')))
    cx, cy, r = fx * mask.width, fy * mask.height, fr * mask.width
    cut = cut.crop((round(cx - r), round(cy - r), round(cx + r), round(cy + r)))
    cut.thumbnail((440, 440), Image.LANCZOS)
    file = out / f'{id}.webp'
    cut.save(file, quality=80, method=6)
    total += file.stat().st_size
print(f'ok   {len(sys.argv[2:] or CUT)} pictures, {total // 1024} kB')
