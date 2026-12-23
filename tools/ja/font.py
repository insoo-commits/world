"""Japanese font for the ja pack: Noto Sans JP (SIL OFL, variable 400-700) cut to the characters the pack uses.
   python3 tools/ja/font.py /path/NotoSansJP-VF.otf   (from github.com/notofonts/noto-cjk Sans/Variable/OTF/Subset)
   -> lang/ja/font/jp.woff2 ("JP Local" in app.css). Re-run after new Japanese text (build first)."""
import sys, re, os, glob
from fontTools import subset
from fontTools.ttLib import TTFont
root = os.path.join(os.path.dirname(__file__), "../..")
text = ""
for f in ["lang/ja/data.js", "lang/ja/config.js", "langs.js", "app.js"]: text += open(os.path.join(root, f), encoding="utf8").read()
han = set(c for c in text if "㐀" <= c <= "鿿")   # langs.js, app.js also hold Chinese words: letters the Japanese font lacks are skipped
punct = "　、。・ー々〜「」『』【】？！：；（）“”‘’…—～￥" + "".join(chr(c) for c in range(0x3041, 0x3100))
chars = "".join(sorted(han)) + punct
opt = subset.Options(); opt.flavor = "woff2"; opt.layout_features = ["*"]; opt.name_IDs = ["*"]; opt.notdef_outline = True
f = TTFont(sys.argv[1]); s = subset.Subsetter(opt); s.populate(text=chars); s.subset(f)
out = os.path.join(root, "lang/ja/font/jp.woff2"); f.flavor = "woff2"; f.save(out)
print(len(han), "characters ->", out, os.path.getsize(out), "bytes")
