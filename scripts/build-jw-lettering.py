"""Build the hero's name-only font. Run with Python and fonttools[woff]."""

import json
from pathlib import Path

from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.svgLib.path import parse_path

ROOT = Path(__file__).resolve().parents[1]
STYLES = json.loads(Path(__file__).with_name("jw-lettering.json").read_text())
NAME = "JamieWilson"
SPACE = 335
ADVANCE = 6050


def build():
    builder = FontBuilder(1000, isTTF=True)
    glyphs = {key: TTGlyphPen(None).glyph() for key in (".notdef", "space")}
    metrics = {".notdef": (500, 0), "space": (SPACE, 0)}
    features = []
    # The first design also serves as the default without stylistic sets.
    first = next(iter(STYLES.values()))
    for index, style in enumerate([first, *STYLES.values()]):
        tag = f"ss{index:02d}"
        outlines = style["glyphs"]
        gap, height, slant = style["gap"], style["height"], style["slant"]
        # Each outline is [ink width, SVG path] on a 100-unit cap height.
        # Hold the whole name to 6.05em so the hero never reflows on selection.
        width = sum(outlines[c][0] + gap for c in NAME)
        sx = (ADVANCE - SPACE) / (width + slant)
        transform = (sx, 0, -slant * sx / 100, -height / 100, slant * sx, 360 + height / 2)
        substitutions = []
        for char, (ink, path) in outlines.items():
            key = f"{char}.{tag}" if index else char
            pen = TTGlyphPen(None)
            parse_path(path, TransformPen(pen, transform))
            glyph = pen.glyph()
            glyph.recalcBounds({})
            glyphs[key] = glyph
            metrics[key] = (round((ink + gap + (slant if char == "n" else 0)) * sx), glyph.xMin)
            substitutions.append(f"sub {char} by {key};")
        if index:
            features.append(f"feature {tag} {{ {' '.join(substitutions)} }} {tag};")

    builder.setupGlyphOrder(list(glyphs))
    builder.setupCharacterMap({32: "space", **{ord(c): c for c in NAME}})
    builder.setupGlyf(glyphs)
    builder.setupHorizontalMetrics(metrics)
    builder.setupHorizontalHeader(ascent=860, descent=-140)
    builder.setupNameTable({
        "familyName": "JW Lettering", "styleName": "Regular",
        "fullName": "JW Lettering", "psName": "JWLettering-Regular",
    })
    builder.setupOS2(sTypoAscender=860, sTypoDescender=-140, usWinAscent=860, usWinDescent=140)
    builder.setupPost()
    addOpenTypeFeaturesFromString(builder.font, "\n".join(features))
    builder.font.recalcTimestamp = False
    builder.font["head"].created = builder.font["head"].modified = 3849984000
    builder.font.flavor = "woff2"
    builder.save(ROOT / "assets/fonts/jw-lettering.woff2")


if __name__ == "__main__":
    build()
