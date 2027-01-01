# /// script
# dependencies = ["fonttools"]
# ///
"""Andika Bold as outlines, for letters to colour: text with a stroke becomes Type 3 fonts in Chromium's PDF.

Prints {letter: [svg path, advance]} as JSON, in font units with y down. Run with: uv run book/letters.py <text>
"""
import json
import sys
from pathlib import Path

from fontTools.misc.transform import Transform
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

font = TTFont(Path(__file__).resolve().parent.parent / "tools/fonts/Andika-Bold.ttf")
glyphs, cmap = font.getGlyphSet(), font.getBestCmap()
out = {}
for char in sorted(set(sys.argv[1])):
    glyph = glyphs[cmap[ord(char)]]
    path, bounds = SVGPathPen(glyphs), BoundsPen(glyphs)
    glyph.draw(TransformPen(path, Transform(1, 0, 0, -1, 0, 0)))
    glyph.draw(bounds)
    out[char] = {"d": path.getCommands(), "advance": glyph.width, "box": bounds.bounds}
print(json.dumps(out))
