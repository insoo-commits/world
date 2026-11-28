#!/usr/bin/env python3
"""Second pass: app.js / intro.js read Lao-only values from window.LANG (lang/lo/config.js)."""
import sys, os, re
root = sys.argv[1]
p = os.path.join(root, "app.js")
s = open(p, encoding="utf8").read()

def rep1(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, (old[:60], n)
    s = s.replace(old, new)

# 0. header: language values come from lang/<code>/config.js
s = ('/* Shared app code (all languages). The language pack is loaded before this file: lang/<code>/config.js (window.LANG),\n'
     '   lang/<code>/audio/index.js, lang/<code>/data.js, lang/<code>/lang.js. LK = that language\'s storage prefix (lao- for Lao). */\n'
     'const LANG=window.LANG,LK=LANG.store,FLC=LANG.chars,ADBN="audio-"+LANG.code;\n') + s
# core app-config: values from LANG
rep1('  app: "PhasaLAO",', '  app: LANG.app,')
rep1('  store: "lao-",', '  store: LANG.store,')
# 1. IndexedDB of saved clips: one per language (audio-lo)
rep1('indexedDB.open("lao-audio",1)', 'indexedDB.open(ADBN,1)', 3)
# 2. storage keys: "lao-xxx" -> K+"xxx" (code only; the PhasaKAO-era cache name lao-audio-v2 too, same string for Lao)
s, n = re.subn(r'"lao-([a-z0-9-]*)"', r'LK+"\1"', s)
print("storage keys", n)
# 3. script range
rep1('const RX=/[\\u0E80-\\u0EFF]+/g;', 'const RX=new RegExp("["+FLC+"]+","g");')
rep1('const m=/[\\u0E80-\\u0EFF]+/g;', 'const m=new RegExp("["+FLC+"]+","g");')
rep1("const laoWrap=t=>esc(t).replace(/([຀-໿][຀-໿\\s◌]*)/g,'<span class=\"lo\">$1</span>');",
     "const FLW=new RegExp(\"([\"+FLC+\"][\"+FLC+\"\\\\s◌]*)\",\"g\");/* foreign-language runs (class lo = the language being learned) */\nconst laoWrap=t=>esc(t).replace(FLW,'<span class=\"lo\">$1</span>');")
rep1('/[\\u0E80-\\u0EFF]/.test(q)', 'new RegExp("["+FLC+"]").test(q)')
# 4. voices, segmenter, names
rep1('VLO=vs.find(v=>/^lo([-_]|$)/i.test(v.lang))||null', 'VLO=vs.find(v=>new RegExp("^"+LANG.seg+"([-_]|$)","i").test(v.lang))||null')
rep1('현재 음성: <b>라오스어 녹음 (mp3)</b>', '현재 음성: <b>${LANG.name} 녹음 (mp3)</b>')
rep1('n.innerHTML="현재 음성: <b>${LANG.name} 녹음 (mp3)</b> · 오프라인에서도 재생돼요.";', 'n.innerHTML=`현재 음성: <b>${LANG.name} 녹음 (mp3)</b> · 오프라인에서도 재생돼요.`;')
rep1('`현재 음성: <b>라오스어 (${esc(VLO.name)})</b>`:`현재 음성: <b>한국어 독음 읽기</b> · 이 기기에 라오스어 음성이 없어요.`',
     '`현재 음성: <b>${LANG.name} (${esc(VLO.name)})</b>`:`현재 음성: <b>한국어 독음 읽기</b> · 이 기기에 ${LANG.name} 음성이 없어요.`')
rep1('new Intl.Segmenter("lo",{granularity:"word"})', 'new Intl.Segmenter(LANG.seg,{granularity:"word"})')
rep1('u.lang="lo-LA"', 'u.lang=LANG.tts')
rep1('type:"라오스어 고르기"', 'type:LANG.name+" 고르기"')
rep1('에 알맞은 라오스어는?', '에 알맞은 ${LANG.name}는?')
# 5. audio paths: lang/<code>/audio/
rep1('return "audio/"+k+".mp3"', 'return LANG.audio+k+".mp3"')
rep1('fetch("audio/p/"+PK[i][0]+".bin?h="', 'fetch(LANG.audio+"p/"+PK[i][0]+".bin?h="')
rep1('("audio/_gap"+ms+".mp3")', '(LANG.audio+"_gap"+ms+".mp3")')
# 6. stats: the language's own sheet (empty = off)
m = re.search(r'const STATS_URL="[^"]*";', s); assert m
s = s.replace(m.group(0), 'const STATS_URL=LANG.stats||"";')
# rep() / tone marks exist only in some languages
open(p, "w", encoding="utf8").write(s)

q = os.path.join(root, "intro.js")
t = open(q, encoding="utf8").read()
t, n = re.subn(r'"lao-([a-z0-9-]*)"', r'LK+"\1"', t)
print("intro keys", n)
open(q, "w", encoding="utf8").write(t)
