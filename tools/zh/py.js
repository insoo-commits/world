/* Fills tools/zh/src/py.json (text -> [[word, "pin1 yin1"] | [punctuation, null], ...]) for the texts build.js could not read.
   node tools/zh/build.js   (writes /tmp/zh-need.json when texts are missing)
   node tools/zh/py.js      (reads it, adds them to the cache)        node tools/zh/py.js --all   (remakes every cache entry)
   Needs, outside the repo: pinyin-pro (npm i pinyin-pro in $PINYIN_PRO, default /tmp/zhdeps) for tones with 一/不 tone change,
   and jieba (see tools/zh/seg.py) for words. Corrections: tools/zh/src/pyfix.txt "汉字 | han4 zi4" (wins over pinyin-pro; also keeps the
   word whole), "-汉字" splits a jieba word. Words with a light tone (경성) are written with 0: 谢谢 | xie4 xie0. */
const fs = require("fs"), path = require("path"), {execFileSync} = require("child_process");
const {pinyin} = require(path.join(process.env.PINYIN_PRO || "/tmp/zhdeps", "node_modules/pinyin-pro"));
const {CACHE} = require("./rd.js");
const S = p => path.join(__dirname, "src", p);
let C = {}; try { C = JSON.parse(fs.readFileSync(CACHE, "utf8")); } catch (e) {}
const all = process.argv.includes("--all");
let texts = all ? Object.keys(C) : []; try { if (!all) texts = JSON.parse(fs.readFileSync("/tmp/zh-need.json", "utf8")); } catch (e) {}
if (all) try { texts = [...new Set(texts.concat(JSON.parse(fs.readFileSync("/tmp/zh-need.json", "utf8"))))]; } catch (e) {}
/* corrections */
const FIX = {}, SPLIT = [], CTX = new Set();   /* "~我得 | wo3 dei3" = tones only in this context, not a word for jieba */
for (const raw of fs.readFileSync(S("pyfix.txt"), "utf8").split("\n")){
  const l = raw.replace(/#.*$/, "").trim(); if (!l) continue;
  if (l[0] === "-"){ SPLIT.push(l.slice(1).trim()); continue; }
  let [w, p] = l.split("|").map(x => x.trim());
  if (w[0] === "~"){ w = w.slice(1); CTX.add(w); }
  if (p.split(/\s+/).length !== [...w].length) throw new Error("pyfix: syllables ≠ characters: " + l);
  FIX[w] = p.split(/\s+/);
}
const FK = Object.keys(FIX).sort((a, b) => b.length - a.length);
/* headwords stay whole words */
const words = new Set(FK.filter(w => !CTX.has(w)));
for (const f of fs.readdirSync(path.join(__dirname, "src")).filter(f => /^p\d.*\.txt$/.test(f)))
  for (const l of fs.readFileSync(S(f), "utf8").split("\n")) if (/^w /.test(l)){ const h = l.slice(2).split(" | ")[0].trim(); if (/^[㐀-鿿]{2}$/.test(h) && !/[你我他她您它了吗呢吧很的好]/.test(h)) words.add(h); }   /* two-character headwords only: phrases (认识你很高兴) are cut as usual */
if (!texts.length){ console.log("nothing to do"); process.exit(0); }
const segs = JSON.parse(execFileSync("python3", [path.join(__dirname, "seg.py")], {input: JSON.stringify({texts, words: [...words], split: SPLIT}), maxBuffer: 1 << 28}).toString());
const HAN = /[㐀-鿿]/;
let n = 0;
texts.forEach((t, k) => {
  const chars = [...t];
  const P = pinyin(t, {type: "all"}).map(x => x.isZh ? x.pinyin.normalize("NFD").replace(/[̀́̌̄]/g, "").normalize("NFC") + (x.num || 0) : null);
  if (P.length !== chars.length) throw new Error("pinyin length " + t);
  /* corrections by longest match */
  for (let i = 0; i < chars.length; i++){
    for (const w of FK){ if (t.startsWith(w, i) || chars.slice(i, i + [...w].length).join("") === w){ FIX[w].forEach((p, j) => { P[i + j] = p; }); i += [...w].length - 1; break; } }
  }
  /* light tones pinyin-pro misses: 得 after a verb (睡得好 shuì de hǎo, 听得懂), 个 as a counter (两个人 liǎng ge rén),
     不 in the middle of a three-character word (听不懂 tīng bu dǒng, 对不起, 来不及) and in V不V (对不对) */
  const fixed = new Set(); for (let i = 0; i < chars.length; i++) for (const w of FK) if (chars.slice(i, i + [...w].length).join("") === w) for (let j = 0; j < [...w].length; j++) fixed.add(i + j);
  let at = 0; const wordAt = []; for (const w of segs[k]){ const L = [...w].length; for (let j = 0; j < L; j++) wordAt[at + j] = [w, j, L]; at += L; }
  chars.forEach((c, i) => {
    if (fixed.has(i) || !P[i]) return;
    const prev = chars[i - 1] || "", next = chars[i + 1] || "", [w, j, L] = wordAt[i] || ["", 0, 1];
    if (c === "得" && P[i] === "de2" && HAN.test(prev) && !"取获难心记懂觉值".includes(prev) && next !== "到" && !/^得[到了]/.test(w)) P[i] = "de0";
    if (c === "子" && P[i] === "zi3" && L >= 2 && j > 0 && !/孔子|老子|电子|原子|男子|女子|君子|游子|分子/.test(w)) P[i] = "zi0";   /* 饺子 jiǎozi */
    if (c === "个" && P[i] === "ge4" && !/个[人子性]|各个/.test(w)) P[i] = "ge0";
    if (c === "不" && /^bu[24]$/.test(P[i]) && ((L === 3 && j === 1 && w !== "不不") || (prev && prev === next))) P[i] = "bu0";
  });
  const out = []; let i = 0;
  for (const w of segs[k]){
    const L = [...w].length, ps = P.slice(i, i + L); i += L;
    if (HAN.test(w) && (w === "们" || w === "儿") && out.length && out[out.length - 1][1]){ out[out.length - 1][0] += w; out[out.length - 1][1] += " " + ps.join(" ").replace(/^er2$/, "r0"); }   /* 孩子们 háizimen */
    else if (HAN.test(w)) out.push([w, ps.map(p => p || "?").join(" ")]);
    else if (out.length && !out[out.length - 1][1] && !/\s/.test(w)) out[out.length - 1][0] += w;
    else if (w.trim()) out.push([w, null]);
  }
  C[t] = out; n++;
});
const sorted = {}; for (const k of Object.keys(C).sort()) sorted[k] = C[k];
fs.writeFileSync(CACHE, JSON.stringify(sorted, null, 0).replace(/\],"/g, "],\n\""));
console.log("py.json +", n, "texts,", Object.keys(C).length, "in all");
