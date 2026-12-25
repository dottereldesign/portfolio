"""Build the hero lettering with python -m pip install fonttools brotli."""
from pathlib import Path
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.svgLib.path import parse_path
from fontTools.pens.transformPen import TransformPen

# 100-unit cap height, 76-unit x-height. Inner contours run counterclockwise.
letters = {
    ".notdef": (60, ""),
    "space": (40, ""),
    "J": (63, "M0 0H63V71L34 100H0V71H21L29 63V29H0Z"),
    "a": (72, "M0 43L19 24H72V100H44V92L36 100H0Z M29 53V76H37L43 70V47H35Z"),
    "m": (112, "M0 24H28V33L37 24H67V33L76 24H112V100H84V49H76L70 55V100H42V49H34L28 55V100H0Z"),
    "i": (29, "M0 0H29V18H0Z M0 24H29V100H0Z"),
    "e": (72, "M0 43L19 24H72V69H28V79H72V100H0Z M28 45V55H44V45Z"),
    "W": (125, "M0 0H33V71H39L46 64V0H79V71H85L92 64V0H125V71L96 100H62V84L46 100H22L0 78Z"),
    "l": (29, "M0 0H29V100H0Z"),
    "s": (68, "M0 41L17 24H68V45H27V52H68V83L51 100H0V79H41V72H0Z"),
    "o": (73, "M0 43L19 24H73V81L54 100H0Z M29 53V76H38L44 70V48H34Z"),
    "n": (73, "M0 24H29V33L38 24H73V100H44V49H35L29 55V100H0Z"),
}

font = FontBuilder(1400, isTTF=True)
font.setupGlyphOrder(list(letters))
font.setupCharacterMap({ord(c): c for c in letters if len(c) == 1} | {32: "space"})
glyphs = {}
for name, (_, path) in letters.items():
    pen = TTGlyphPen(None)
    parse_path(path, TransformPen(pen, (10, 0, 0, -10, 0, 1000)))
    glyphs[name] = pen.glyph()
font.setupGlyf(glyphs)
font.setupHorizontalMetrics({name: ((width + 9) * 10, 0) for name, (width, _) in letters.items()})
font.setupHorizontalHeader(ascent=1200, descent=-200)
font.setupNameTable({"familyName": "JW Display", "styleName": "Regular"})
font.setupOS2(sTypoAscender=1200, sTypoDescender=-200, usWinAscent=1200, usWinDescent=200)
font.setupPost()
font.font.flavor = "woff2"
font.save(Path(__file__).resolve().parents[1] / "assets" / "jw-display.woff2")
