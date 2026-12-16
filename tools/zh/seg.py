"""Word cutting for tools/zh/py.js: reads {"texts": [...], "words": [...]} on stdin, writes [[word, ...], ...] (one list per text).
jieba (pure Python) is used from $JIEBA (a folder holding the jieba package; pip may fail to build it, so unpack the sdist:
pip download --no-deps --no-binary :all: jieba -d /tmp/jb && tar xzf /tmp/jb/jieba-*.tar.gz -C /tmp/jb). "words" = headwords and
pyfix words, added to jieba's dictionary so they stay one word."""
import json, os, sys, warnings
warnings.filterwarnings("ignore")
sys.path.insert(0, os.environ.get("JIEBA", "/tmp/jb/jieba-0.42.1"))
import jieba
jieba.setLogLevel(60)
d = json.load(sys.stdin)
for w in d["words"]:
    if w: jieba.add_word(w, 2000000)
for w in d.get("split", []):
    jieba.del_word(w)
print(json.dumps([list(jieba.cut(t, HMM=False)) for t in d["texts"]], ensure_ascii=False))
