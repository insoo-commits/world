"""Small fonts for the language names (RYU 2026-12-02: lighter first visit).
The language list, the intro badge and the wait screen show every language's own name (native, tile, greet in langs.js).
With the full fonts the phone downloaded ~350 KB of fonts for languages it never studies. This keeps only the letters
of those names, one tiny file per script, as the family "SW Names" (index.html @font-face, unicode-range per script).
Run again after a language's native/tile/greet changes:  python3 tools/world/names_font.py   (needs: pip install fonttools brotli)"""
import re, os, sys
from fontTools import subset
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
src = open(os.path.join(R, "langs.js"), encoding="utf-8").read()
text = "".join(re.findall(r'(?:native|tile|greet):"([^"]*)"', src))
FONTS = [("lao", "lang/lo/lao.woff2"), ("thai", "lang/th/thai.woff2"), ("khmer", "lang/km/khmer.woff2"),
         ("devanagari", "lang/ne/devanagari.woff2"), ("bengali", "lang/bn/bengali.woff2"), ("cyrillic", "lang/mn/font/cyr.woff2"), ("greek", "lang/el/font/greek.woff2"), ("han", "lang/zh/font/sc.woff2"), ("japanese", "lang/ja/font/jp.woff2")]
JA = set("日本語") | set(chr(c) for c in range(0x3040, 0x3100))   # Chinese and Japanese share characters: these come from the Japanese font, the other Han letters from the Chinese one
for name, f in FONTS:
    o = subset.Options(); o.flavor = "woff2"; o.layout_features = ["*"]; o.name_IDs = ["*"]; o.notdef_outline = True
    font = subset.load_font(os.path.join(R, f), o)
    cmap = font.getBestCmap()
    t = "".join(sorted(set(c for c in text if ord(c) in cmap and ord(c) > 0x2FF and (name not in ("han", "japanese") or (c in JA) == (name == "japanese"))))) + "‌‍◌"
    s = subset.Subsetter(o); s.populate(text=t); s.subset(font)
    out = os.path.join(R, "img/names", name + ".woff2"); subset.save_font(font, out, o)
    print(name, len(t), "letters", os.path.getsize(out), "bytes")
