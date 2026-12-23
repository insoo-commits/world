"""Japanese readings for the ja pack: cuts every text into words with their kana, dictionary form and spacing (cache tools/ja/src/yomi.json).
   pip install fugashi unidic-lite   (once, any venv)
   node tools/ja/build.js            -> lists new texts in /tmp/ja-need.json
   python3 tools/ja/yomi.py [--all]  -> adds them to the cache (--all: makes the whole cache again, after a change in yomifix.txt)
   One token: [surface, kana, dictionary form, word class letter, 1 = starts a new spaced piece].
   Spacing = 문절 like Korean 띄어쓰기: particles, endings and suffixes stick to the word before (わたしは かんこくじんです).
   yomifix.txt: "漢字 | よみ [| class]" sets the reading of a piece of text (may cover several words, longest first);
   "漢字~次 | よみ" only when 次 follows, "前~~漢字 | よみ" only after 前; a space inside よみ starts a new spaced piece there, ' keeps two vowels apart in the 한글 (き'いろい 키이로이)."""
import json, os, re, sys, fugashi
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "src")
CACHE, FIX, NEED = os.path.join(D, "yomi.json"), os.path.join(D, "yomifix.txt"), "/tmp/ja-need.json"
tag = fugashi.Tagger()
KAN = re.compile(r"[㐀-鿿々〇ヶ]"); KANA = re.compile(r"^[ぁ-ゖァ-ヺー]+$"); KATA = re.compile(r"^[ァ-ヺー]+$")
hira = lambda s: "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in s)
fixes = []
for l in open(FIX, encoding="utf8"):
    l = l.rstrip("\n")
    if not l.strip() or l[0] == "#": continue
    p = [x.strip() for x in l.split(" | ")]
    k, pre, nxt = p[0], "", ""
    if "~~" in k: pre, k = k.split("~~")
    if "~" in k: k, nxt = k.split("~")
    fixes.append((k, pre, nxt, p[1], p[2] if len(p) > 2 else ""))
fixes.sort(key=lambda f: -(len(f[0]) * 100 + len(f[1]) + len(f[2])))
CL = {"名詞": "n", "代名詞": "n", "動詞": "v", "形容詞": "a", "形状詞": "k", "副詞": "d", "連体詞": "r", "接続詞": "c", "感動詞": "i", "助詞": "p", "助動詞": "x", "接頭辞": "h", "接尾辞": "s", "補助記号": "", "記号": "", "空白": ""}
def cut(t):
    ws, i = [], 0
    for w in tag(t):
        f = w.feature; s = w.surface; i = t.index(s, i)
        c = CL.get(f.pos1, "n")
        k = s if not KAN.search(s) else hira(f.kana or "") 
        if KAN.search(s) and not k: k = "?" + s
        ws.append(dict(s=s, k=k, b=(f.orthBase or s), c=c, i=i, p2=f.pos2 or "", p3=f.pos3 or "", cf=f.cForm or "", l=f.lemma or "")); i += len(s)
    used = [False] * len(t)
    for k, pre, nxt, y, cl in fixes:
        st = 0
        while True:
            a = t.find(k, st)
            if a < 0: break
            st = a + 1; z = a + len(k)
            if any(used[a:z]) or (pre and not t[:a].endswith(pre)) or (nxt and not t[z:].startswith(nxt)): continue
            hit = [j for j, w in enumerate(ws) if w["i"] < z and w["i"] + len(w["s"]) > a]
            if ws[hit[0]]["i"] != a or ws[hit[-1]]["i"] + len(ws[hit[-1]]["s"]) != z:
                if pre or nxt: print("fix not on word edges:", k, "in", t)
                continue
            for q in range(a, z): used[q] = True
            w0 = ws[hit[0]]; w1 = ws[hit[-1]]
            m = dict(w0, s=k, k=y, b=(w0["b"] if len(hit) == 1 else k), fx=1, cf=w1["cf"], c=cl or (w0["c"] if len(hit) == 1 else (w1["c"] if w1["c"] not in "sxp" else "n")))
            if len(hit) > 1: m["p2"], m["p3"] = w0["p2"], w0["p3"]
            ws[hit[0]:hit[-1] + 1] = [m]
    out = []
    for j, w in enumerate(ws):
        pv = ws[j - 1] if j else None
        if not pv or w["i"] > pv["i"] + len(pv["s"]): new = 1
        elif w["c"] in ("p", "x", "s"): new = 0
        elif w["c"] == "": new = 0
        elif pv["c"] == "h": new = 0
        elif w["l"] == "無い" and (pv["s"] == "じゃ" or pv["c"] in ("a", "x") and pv["s"].endswith("く")): new = 0       # じゃないです, よくない
        elif "助動詞語幹" in w["p2"]: new = 0                                                              # おいしそう
        elif pv["s"] == "・" or re.match(r"^[A-Z]+$", pv["s"]): new = 0                                # パク・インス, Lサイズ
        elif pv["c"] == "": new = 1
        elif w["l"] == "為る" and pv["c"] in ("n", "k") and "サ変" in (pv["p3"] + pv["p2"]): new = 0      # 約束する
        elif w["l"] in ("為る", "致す") and pv["c"] in ("n", "v") and j > 1 and ws[j - 2]["c"] == "h": new = 0         # お願いします, お待たせしました
        elif w["l"] == "為さる" and pv["s"] == "ごめん": new = 0
        elif pv["p2"] == "数詞" and w["c"] == "n" and not w["s"].startswith(("一", "二")): new = 0                                              # 三時, 二十人
        elif w["c"] == "n" and pv["c"] == "n" and pv["p2"] != "代名詞" and "副詞可能" not in pv["p3"] and w["p2"] != "数詞" and pv["s"] not in ("私", "何", "誰"):
            new = 0 if (KAN.search(w["s"]) and KAN.search(pv["s"])) or (KATA.match(w["s"]) and KATA.match(pv["s"])) else 1   # 駐車+場, 国際+交流
        else: new = 1
        cc = w["c"]
        if cc == "v" and w["cf"].startswith(("終止形", "連体形")) and w["s"].endswith("う"): cc = "V"      # 思う 오모우, not 오모-
        out.append([w["s"], w["k"], w["b"], cc, new])
    return out
C = {}
if os.path.exists(CACHE): C = json.load(open(CACHE, encoding="utf8"))
todo = json.load(open(NEED, encoding="utf8")) if os.path.exists(NEED) else []
if "--all" in sys.argv: todo = sorted(set(todo) | set(C)); C = {}
for t in todo: C[t] = cut(t)
json.dump(dict(sorted(C.items())), open(CACHE, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
print(len(todo), "texts read,", len(C), "in the cache")
bad = sorted({w[0] for t in todo for w in C[t] if w[1].startswith("?")})
if bad: print("no reading:", bad)
