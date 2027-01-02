"""The small world map on the animal pages: public/img/world.svg.

Source: Natural Earth, 1:110m land (public domain), ne_110m_land.geojson.
  uv run tools/make-world.py path/to/ne_110m_land.geojson
The projection is the one in src/places.ts (onMap).
"""
import json
import sys
from pathlib import Path


def simplify(p, tol):
    """Douglas-Peucker."""
    if len(p) < 3:
        return p
    (ax, ay), (bx, by) = p[0], p[-1]
    dx, dy = bx - ax, by - ay
    n = (dx * dx + dy * dy) ** 0.5
    far, at = 0, 0
    for i in range(1, len(p) - 1):
        x, y = p[i]
        d = abs(dy * (x - ax) - dx * (y - ay)) / n if n else ((x - ax) ** 2 + (y - ay) ** 2) ** 0.5
        if d > far:
            far, at = d, i
    if far <= tol:
        return [p[0], p[-1]]
    return simplify(p[: at + 1], tol)[:-1] + simplify(p[at:], tol)


parts = []
for f in json.loads(Path(sys.argv[1]).read_text(encoding='utf8'))['features']:
    g = f['geometry']
    for poly in [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']:
        ring = [((lon + 180) * 0.82, 84 - lat) for lon, lat in poly[0]]
        area = abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(ring, ring[1:]))) / 2
        if area < 4:  # specks at 320 px
            continue
        half = len(ring) // 2  # a closed ring has no first and last point to measure from
        pts = simplify(ring[: half + 1], 0.35)[:-1] + simplify(ring[half:], 0.35)[:-1]
        parts.append('M' + 'L'.join(f'{x:.1f} {y:.1f}'.replace('.0', '') for x, y in pts) + 'z')
out = Path(__file__).parent.parent / 'public/img/world.svg'
out.write_text(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 295.2 174"><path fill="#bcd9dc" d="M0 0h295.2v174H0z"/>'
    f'<path fill="#93ad72" stroke="#fffaf0" stroke-width=".5" stroke-linejoin="round" d="{"".join(parts)}"/></svg>\n',
    encoding='utf8', newline='\n')
print(out, out.stat().st_size)
