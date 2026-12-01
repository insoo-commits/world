"""Refresh tools/en/cmu.json: the CMU Pronouncing Dictionary entries (first pronunciation) for every English word in tools/en/src/.
   pip install cmudict ; python3 tools/en/cmu.py   (prints words the dictionary does not know: add them to EXC in rd.js)"""
import cmudict, json, os, re, glob
here = os.path.dirname(os.path.abspath(__file__))
d = cmudict.dict()
words = set()
for f in glob.glob(os.path.join(here, "src", "*")):
    for w in re.findall(r"[A-Za-z][A-Za-z'’]*", open(f, encoding="utf8").read()):
        w = w.lower().replace("’", "'").strip("'")
        words.add(w)
        if w.endswith("'s"): words.add(w[:-2])
        if w.endswith("s"): words.add(w[:-1])
out = {w: " ".join(d[w][0]) for w in sorted(words) if w in d}
json.dump(out, open(os.path.join(here, "cmu.json"), "w"), separators=(",", ":"), sort_keys=True)
print(len(out), "words in cmu.json")
