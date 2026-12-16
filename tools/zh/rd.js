/* Chinese readings for the zh pack: pinyin (with tone marks) and 한글 독음, from the word/pinyin cache tools/zh/src/py.json.
   The cache is made by tools/zh/py.js (jieba words + pinyin-pro tones + tools/zh/src/pyfix.txt corrections); this file needs no packages.
   rd(text)  -> the reading line shown in the app (RYU's choice: pinyin + 한글 독음)
   py(text)  -> pinyin only, ko(text) -> 한글 독음 only
   A text that is not in the cache goes to `need` (build.js writes them to /tmp/zh-need.json; run node tools/zh/py.js, then build again).

   한글 독음 rules (real sound, like the other packs' 된소리 rule for unaspirated k t p):
   - unaspirated b d g z zh j = ㅃ ㄸ ㄲ ㅉ ㅉ ㅉ (爸 빠, 大 따, 贵 꾸이, 再见 짜이찌엔, 中国 쭝궈); in a toneless (경성) syllable they are soft ㅂ ㄷ ㄱ ㅈ (爸爸 빠바, 的 더, 个 거)
   - aspirated p t k c ch q = ㅍ ㅌ ㅋ ㅊ ㅊ ㅊ; s = ㅆ, sh = ㅅ, x = ㅆ before i/ie/in/ing/iu/ian (谢谢 씨에시에) and ㅅ before ia/iao/iang/iong/ü (小 샤오, 学 쉬에)
   - zi ci si / zhi chi shi ri = 쯔 츠 쓰 / 쯔 츠 스 르; e = 어 (sh: 셔), ou = 어우, ong = 웅 (中 쭝), ü = 위, -n ㄴ, -ng ㅇ
   - words are written together (你好 니하오), like the pinyin words. */
const fs = require("fs"), path = require("path");
const CACHE = path.join(__dirname, "src/py.json");
let C = {}; try { C = JSON.parse(fs.readFileSync(CACHE, "utf8")); } catch (e) {}
const need = new Set(), bad = new Set();
const HAN = /[\u3400-\u9fff]/;
const norm = s => String(s).replace(/\s+/g, " ").trim();
const reload = () => { try { C = JSON.parse(fs.readFileSync(CACHE, "utf8")); } catch (e) { C = {}; } };

/* ---------- pinyin with tone marks ---------- */
const MK = {a: "āáǎà", e: "ēéěè", i: "īíǐì", o: "ōóǒò", u: "ūúǔù", "ü": "ǖǘǚǜ"};
function mark(syl, t){                       /* syl without tone, e.g. "hao", "lü"; t 0-4 */
  syl = syl.replace(/v|u:/g, "ü");
  if (!t) return syl;
  const low = syl.toLowerCase();
  let i = low.search(/[ae]/);
  if (i < 0) i = low.indexOf("ou");
  if (i < 0){ const m = [...low.matchAll(/[iouü]/g)]; i = m.length ? m[m.length - 1].index : -1; }
  if (i < 0) return syl;
  const v = low[i], up = syl[i] !== v;
  let c = MK[v][t - 1]; if (up) c = c.toUpperCase();
  return syl.slice(0, i) + c + syl.slice(i + 1);
}
const sylOf = s => { const m = /^_?([A-Za-züÜv:]+?)([0-4])?$/.exec(s); if (!m) { bad.add(s); return [s, 0]; } return [m[1], +(m[2] || 0)]; };
const PUN = {"，": ",", "。": ".", "？": "?", "！": "!", "、": ",", "：": ":", "；": ";", "“": "\"", "”": "\"", "‘": "'", "’": "'", "（": "(", "）": ")", "《": "«", "》": "»", "……": "…", "～": "~", "—": "-"};
const punc = s => { let o = s; for (const k in PUN) o = o.split(k).join(PUN[k]); return o; };
function join(parts){
  /* parts: [{w: text, han: bool}] -> spaced line; punctuation sticks to the word before it */
  let o = "";
  for (const p of parts){
    if (!p.han){ const t = punc(p.w); if (/^\s*[,.?!:;…)»\]]/.test(t)) o = o.replace(/\s+$/, "") + t.trim() + " "; else if (/^[«(\["]$/.test(t.trim())) o += t.trim(); else o += t + (t.trim() ? " " : ""); continue; }
    o += p.w + " ";
  }
  return o.replace(/\s+/g, " ").replace(/ ([,.?!:;…)»])/g, "$1").replace(/([«(]) /g, "$1").trim();
}
function toks(text){
  const t = norm(text);
  if (!HAN.test(t)) return [[t, null]];
  const c = C[t];
  if (!c){ need.add(t); return null; }
  return c;
}
function py(text){
  const T = toks(text); if (!T) return "?";
  let line = join(T.map(([w, p]) => {
    if (!p) return {w, han: false};
    const sp = p.split(" "), ss = sp.map(sylOf);   /* "_" before a syllable in pyfix = a new word (王老师 Wáng lǎoshī) */
    /* names: a capital syllable inside a word starts a new name part (李明 Lǐ Míng); a, o, e inside a word get ' (西安 Xī'ān) */
    return {w: ss.map(([s, t], k) => (k && (/^[A-Z]/.test(s) || sp[k][0] === "_") ? " " : k && /^[aoe]/.test(s) ? "'" : "") + mark(s, t)).join(""), han: true};
  }));
  /* capital letter at the start of a sentence */
  line = line.replace(/(^|[.?!]\s+|^["«(])([a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü])/g, (m, a, c) => a + c.toUpperCase());
  return line;
}

/* ---------- 한글 독음 ---------- */
const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", JUNG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ", JONG = ["", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];
const H = (c, v, f) => String.fromCharCode(0xAC00 + (CHO.indexOf(c) * 21 + JUNG.indexOf(v)) * 28 + JONG.indexOf(f || ""));
const INI = ["zh", "ch", "sh", "b", "p", "m", "f", "d", "t", "n", "l", "g", "k", "h", "j", "q", "x", "r", "z", "c", "s", "y", "w"];
function hg(syl, tone){
  let s = syl.toLowerCase().replace(/v|u:/g, "ü");
  if (s === "r") return "ㄹ";                          /* erhua -r: joined to the syllable before in ko() */
  if (s === "er") return "얼";
  if (s === "m" || s === "hm") return "음"; if (s === "ng") return "응";
  let ini = INI.find(x => s.startsWith(x)) || "", fin = s.slice(ini.length);
  /* y / w spellings -> finals */
  if (ini === "y"){ ini = ""; fin = ({i: "i", in: "in", ing: "ing", u: "ü", ue: "üe", uan: "üan", un: "ün", ou: "iu", e: "ie", o: "io"})[fin] || ("i" + fin); }
  else if (ini === "w"){ ini = ""; fin = ({u: "u", ei: "ui", en: "un"})[fin] || ("u" + fin); }
  if ("jqx".includes(ini) && ini && /^u/.test(fin)) fin = fin.replace(/^u/, "ü");
  const soft = !tone;
  const C0 = {b: soft ? "ㅂ" : "ㅃ", p: "ㅍ", m: "ㅁ", f: "ㅍ", d: soft ? "ㄷ" : "ㄸ", t: "ㅌ", n: "ㄴ", l: "ㄹ", g: soft ? "ㄱ" : "ㄲ", k: "ㅋ", h: "ㅎ",
    j: soft ? "ㅈ" : "ㅉ", q: "ㅊ", x: "ㅆ", zh: soft ? "ㅈ" : "ㅉ", ch: "ㅊ", sh: "ㅅ", r: "ㄹ", z: soft ? "ㅈ" : "ㅉ", c: "ㅊ", s: "ㅆ", "": "ㅇ"}[ini];
  if (C0 === undefined){ bad.add(syl); return syl; }
  let c = C0;
  if (ini === "x" && /^(ia|iao|iang|iong|ü)/.test(fin)) c = "ㅅ";
  const buzz = ["z", "c", "s", "zh", "ch", "sh", "r"].includes(ini);
  const gkh = ["g", "k", "h"].includes(ini);
  const sh = ini === "sh";
  /* final -> list of [vowel, coda] syllables; the first takes the initial */
  const F = {
    a: [["ㅏ"]], o: [["ㅗ"]], e: [[sh ? "ㅕ" : "ㅓ"]], ai: [["ㅏ"], ["ㅣ"]], ei: [["ㅔ"], ["ㅣ"]], ao: [["ㅏ"], ["ㅗ"]], ou: [[sh ? "ㅕ" : "ㅓ"], ["ㅜ"]],
    an: [["ㅏ", "ㄴ"]], en: [[sh ? "ㅕ" : "ㅓ", "ㄴ"]], ang: [["ㅏ", "ㅇ"]], eng: [[sh ? "ㅕ" : "ㅓ", "ㅇ"]], ong: [["ㅜ", "ㅇ"]],
    i: [[buzz ? "ㅡ" : "ㅣ"]], ia: [["ㅑ"]], iao: [["ㅑ"], ["ㅗ"]], ie: ini ? [["ㅣ"], ["ㅔ"]] : [["ㅖ"]], iu: ini ? [["ㅣ"], ["ㅜ"]] : [["ㅕ"], ["ㅜ"]],
    ian: ini ? [["ㅣ"], ["ㅔ", "ㄴ"]] : [["ㅖ", "ㄴ"]], in: [["ㅣ", "ㄴ"]], iang: [["ㅑ", "ㅇ"]], ing: [["ㅣ", "ㅇ"]], iong: [["ㅠ", "ㅇ"]], io: [["ㅛ"]],
    u: [["ㅜ"]], ua: [["ㅘ"]], uo: (gkh || !ini) ? [["ㅝ"]] : [["ㅜ"], ["ㅓ"]], uai: [["ㅘ"], ["ㅣ"]], ui: ini ? [["ㅜ"], ["ㅣ"]] : [["ㅞ"], ["ㅣ"]],
    uan: (gkh || !ini) ? [["ㅘ", "ㄴ"]] : [["ㅜ"], ["ㅏ", "ㄴ"]], un: ini ? [["ㅜ", "ㄴ"]] : [["ㅝ", "ㄴ"]], uang: (gkh || !ini) ? [["ㅘ", "ㅇ"]] : [["ㅜ"], ["ㅏ", "ㅇ"]], ueng: [["ㅝ", "ㅇ"]],
    "ü": [["ㅟ"]], "üe": [["ㅟ"], ["ㅔ"]], "üan": [["ㅟ"], ["ㅔ", "ㄴ"]], "ün": [["ㅟ", "ㄴ"]]
  }[fin];
  if (!F){ bad.add(syl); return syl; }
  return F.map(([v, f], k) => H(k ? "ㅇ" : c, v, f)).join("");
}
function ko(text){
  const T = toks(text); if (!T) return "?";
  /* erhua 儿 (哪儿 nǎr): ㄹ becomes the last sound of the syllable before (나 → 날, 디엔 → 디엘) */
  /* erhua r: the syllable loses -n / -i and takes ㄹ (点儿 띠알, 一会儿 이훨, 块儿 콸, 哪儿 날) */
  const H0 = 0xAC00, isH = ch => ch && ch.charCodeAt(0) >= H0 && ch.charCodeAt(0) < H0 + 11172;
  const er = a => { let o = ""; for (const x of a){ if (x !== "ㄹ") { o += x; continue; }
    if (o.length >= 2 && o.endsWith("엔") && isH(o[o.length - 2])) o = o.slice(0, -1) + "아";
    else if (o.length >= 2 && o.endsWith("이") && isH(o[o.length - 2]) && (o.charCodeAt(o.length - 2) - H0) % 28 === 0){ o = o.slice(0, -1); const c = o.charCodeAt(o.length - 1) - H0; if (Math.floor(c % 588 / 28) === 13) o = o.slice(0, -1) + String.fromCharCode(c - (c % 588) + 14 * 28 + H0); }
    else if (o.endsWith("엔") || o.endsWith("안") || o.endsWith("완")) o = o.slice(0, -1) + String.fromCharCode(o.charCodeAt(o.length - 1) - 4);
    const c = o.charCodeAt(o.length - 1) - H0; if (c < 0 || c > 11171) continue; o = o.slice(0, -1) + String.fromCharCode(H0 + c - (c % 28) + 8); } return o; };
  return join(T.map(([w, p]) => p ? {w: er(p.split(" ").map(x => (x[0] === "_" ? " " : "") + hg(...sylOf(x)))), han: true} : {w, han: false}));
}
/* the app's reading line: pinyin · 한글 (one line; [[汉字]] in Korean texts shows only the 한글, see build.js) */
const rd = text => { const a = py(text), b = ko(text); return a === b ? a : a + " · " + b; };
module.exports = {rd, py, ko, hg, mark, need, bad, reload, CACHE};
