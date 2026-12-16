"""Chinese font for the zh pack: Noto Sans SC (SIL OFL, variable 400-700) cut to the characters the pack uses.
   python3 tools/zh/font.py /path/NotoSansSC-VF.otf   (from github.com/notofonts/noto-cjk Sans/Variable/OTF/Subset)
   -> lang/zh/font/sc.woff2 ("SC Local" in app.css). Re-run after new Chinese text (build first)."""
import sys, re, os, glob
from fontTools import subset
from fontTools.ttLib import TTFont
root = os.path.join(os.path.dirname(__file__), "../..")
text = ""
for f in ["lang/zh/data.js", "lang/zh/config.js", "langs.js", "app.js"]: text += open(os.path.join(root, f), encoding="utf8").read()
han = set(c for c in text if "㐀" <= c <= "鿿")
punct = "，。？！、：；“”‘’（）《》…—·～￥"
chars = "".join(sorted(han)) + punct
opt = subset.Options(); opt.flavor = "woff2"; opt.layout_features = ["*"]; opt.name_IDs = ["*"]; opt.notdef_outline = True
f = TTFont(sys.argv[1]); s = subset.Subsetter(opt); s.populate(text=chars); s.subset(f)
out = os.path.join(root, "lang/zh/font/sc.woff2"); f.flavor = "woff2"; f.save(out)
print(len(han), "characters ->", out, os.path.getsize(out), "bytes")
