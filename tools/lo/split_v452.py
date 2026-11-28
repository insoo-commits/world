#!/usr/bin/env python3
"""Split PhasaLAO app.js (v4.52) into engine app.js + lang/lo/data.js + lang/lo/lang.js.
Line numbers are those of lao-app main ddae333 app.js (1180 lines)."""
import sys, os, re
root = sys.argv[1]
src = open(os.path.join(root, "app.js"), encoding="utf8").read().split("\n")
assert src[1179].startswith("// 당겨서 새로고침"), "unexpected app.js"
L = lambda n: src[n - 1]
rng = lambda a, b: list(range(a, b + 1))

DATA = [291] + rng(293, 294) + rng(296, 306) + rng(326, 330) + rng(552, 560) + [619, 620]
REP = rng(393, 398)
TONE = rng(576, 598) + [607]
SENSE = rng(622, 675)
MIG = rng(334, 348)        # + the IDMAP13 part of 360
moved = set(DATA + REP + TONE + SENSE + MIG)

# line 360: comment + IDMAP13 migration; line 359: DONE/WRONG/STAR (stays in engine)
l360 = L(360)
assert l360.startswith("/* v3.13 RYU: 같이 쓰는 말") and "IDMAP13" in l360
moved.add(360)

HEAD = "/* Language pack: Lao (라오스어), from PhasaLAO v4.52. %s\n   Loaded before app.js (classic scripts share top-level const/let, so app.js uses these names directly). */"
data = [HEAD % "Learning data: DATA (tabs P, bundles B), NDICT/NSTOP (※ notes), LAOINFO (라오스 tab), HELPINFO (도움말 tab), BLAB/titles, SUBPIC, SWATCH."]
data += [L(n) for n in sorted(DATA)]
lang = [HEAD % "Lao-only rules: ໆ reading (rep), tone marks (TN, TLEG), sense rules for ※ notes (NSENSE…), progress moves after old renumbering (LMIGRATE)."]
lang += [L(n) for n in REP] + [L(n) for n in TONE] + [L(n) for n in SENSE]
lang += ["/* old PhasaLAO bundle renumbering (v1-v3): moves saved progress once (lao-idv). Lao only: other languages must not run it.",
         "   Returns the (moved) known words and saved selection; DONE/WRONG/STAR are saved back to storage here. */",
         "function LMIGRATE(store){"]
lang += [L(n) for n in MIG]
lang += ['let DONE=store.get("lao-done",{}),WRONG=store.get("lao-wrong",{}),STAR=store.get("lao-star",{});', l360, "return {known,saved}}"]

eng = []
for i, line in enumerate(src, 1):
    if i == 334:
        eng.append('const MIG=typeof LMIGRATE==="function"?LMIGRATE(store):null;/* language pack: old renumbering moves (lang/lo/lang.js) */let known=MIG?MIG.known:store.get("lao-known",{});const saved=MIG?MIG.saved:store.get("lao-sel",{});')
    if i in moved:
        continue
    eng.append(line)

os.makedirs(os.path.join(root, "lang/lo"), exist_ok=True)
open(os.path.join(root, "lang/lo/data.js"), "w", encoding="utf8").write("\n".join(data) + "\n")
open(os.path.join(root, "lang/lo/lang.js"), "w", encoding="utf8").write("\n".join(lang) + "\n")
open(os.path.join(root, "app.js"), "w", encoding="utf8").write("\n".join(eng))
print(len(eng), len(data), len(lang))
