/* RYU 2026-12-05: readings follow the real sound, for the packs whose data came from the old single-language apps (sw rw th km lo; no rd.js).
   node tools/core/rdpost.js <code>   rewrites lang/<code>/data.js (DATA) in place. Run once; running it again changes nothing.
   - every pack: a ㅅ final in a reading becomes ㅌ (tools/core/rdfix.js; ㅅ and ㅌ finals sound the same, [t̚]).
   - sw rw: k t p are not breathy (unaspirated) and s is a clear [s], so ㅋ ㅌ ㅍ ㅅ from k t p s become ㄲ ㄸ ㅃ ㅆ
     (Asante 아싼떼, Kaka 까까). Per word, the Hangul ㅋ/ㅌ/ㅍ/ㅅ are matched in order with the letters that give them
     (k kh · t th · p ph f · s sh th); a word is changed only where the counts agree, so f(ㅍ), sh(시), th, kh keep theirs.
     rw: p is left (it comes after m, mp = [mpʰ]).
   Readings: w[2], examples w[4][][1], pr[][][1], dl[][2], sm[1], "word(독음)" / "word(독음 · 뜻)" inside any text, and NRD (note readings, data.js and lang.js). */
const fs = require("fs"), path = require("path");
const {tcoda} = require("./rdfix.js");
const code = process.argv[2]; if (!code) throw new Error("usage: node tools/core/rdpost.js <code>");
const file = path.join(__dirname, "../../lang", code, "data.js");
const L = fs.readFileSync(file, "utf8").split("\n");
const i = L.findIndex(x => x.startsWith("const DATA=JSON.parse("));
const m = L[i].match(/^const DATA=JSON\.parse\((".*")\);$/); if (!m) throw new Error("DATA line");
const D = JSON.parse(JSON.parse(m[1]));
const LAT = code === "sw" || code === "rw";
/* jamo classes: [initial index in Hangul, tense index, letter units (longest first) → true if the unit should turn tense] */
const IX = {"ㄱ":0,"ㄲ":1,"ㄴ":2,"ㄷ":3,"ㄸ":4,"ㄹ":5,"ㅁ":6,"ㅂ":7,"ㅃ":8,"ㅅ":9,"ㅆ":10,"ㅇ":11,"ㅈ":12,"ㅉ":13,"ㅊ":14,"ㅋ":15,"ㅌ":16,"ㅍ":17,"ㅎ":18};
const CLS = [
  {j: "ㅋ", to: "ㄲ", units: [["kh", 0], ["k", 1]]},
  {j: "ㅌ", to: "ㄸ", units: [["th", 0], ["t", 1]]},
  {j: "ㅍ", to: "ㅃ", units: [["ph", 0], ["f", 0], ["p", code === "sw" ? 1 : 0]]},
  {j: "ㅅ", to: "ㅆ", units: [["sh", 0], ["th", 0], ["s", 1]]}];
const units = (w, c) => { const o = []; const s = w.toLowerCase(); for (let k = 0; k < s.length; ){ const u = c.units.find(([x]) => s.startsWith(x, k)); if (u){ o.push(u[1]); k += u[0].length; } else k++; } return o; };
let changed = 0, skipped = 0;
function word(lw, hw){
  let h = [...hw];
  for (const c of CLS){
    const us = units(lw, c); const pos = [];
    h.forEach((ch, k) => { const n = ch.charCodeAt(0) - 0xAC00; if (n >= 0 && n < 11172 && Math.floor(n / 588) === IX[c.j]) pos.push(k); });
    if (!us.some(x => x)) continue;
    if (us.length !== pos.length){ skipped++; continue; }
    us.forEach((t, k) => { if (!t) return; const p = pos[k], n = h[p].charCodeAt(0) - 0xAC00; h[p] = String.fromCharCode(0xAC00 + n + (IX[c.to] - IX[c.j]) * 588); });
  }
  return h.join("");
}
/* one reading next to its text: word by word where the word counts agree */
function fix(src, r){
  if (typeof r !== "string") return r;
  let o = r;
  if (LAT && typeof src === "string"){
    const sw = src.split(/\s+/).filter(Boolean), rw = r.split(" ");
    const hs = /[가-힣]/, ls = sw.filter(x => /[A-Za-z]/.test(x));
    if (sw.length === rw.length) o = rw.map((x, k) => hs.test(x) ? word(sw[k].replace(/[^A-Za-z']/g, ""), x) : x).join(" ");
    else if (ls.length === rw.filter(x => hs.test(x)).length){ let k = 0; o = rw.map(x => hs.test(x) ? word(ls[k++].replace(/[^A-Za-z']/g, ""), x) : x).join(" "); }   /* "jina langu ni" · "지나 랑구 니 …" */
    else skipped++;
  }
  const t = tcoda(o); if (t !== r) changed++; return t;
}
/* "Habari(하바리)?", "kutamka(쿠탐카 · 발음하다)" inside text */
const FOREIGN = LAT ? "A-Za-z'’" : "\\u0E00-\\u0EFF\\u1780-\\u17FF\\u19E0-\\u19FF";
const INL = new RegExp("([" + FOREIGN + "][" + FOREIGN + " \\-]*?)\\(([\\uAC00-\\uD7A3][\\uAC00-\\uD7A3 ,.!?~-]*?)(\\s·\\s[^)]*)?\\)", "g");
const inline = s => typeof s !== "string" ? s : s.replace(INL, (all, a, r, rest) => { const n = r.trim().split(/\s+/).length, toks = a.trim().split(/\s+/); return a + "(" + fix(toks.slice(-n).join(" "), r) + (rest || "") + ")"; });
const deep = v => typeof v === "string" ? inline(v) : Array.isArray(v) ? v.map(deep) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)])) : v;
for (const id of Object.keys(D.B)){
  const b = D.B[id];
  for (const w of b.w || []){ w[2] = fix(w[0], w[2]); for (const e of w[4] || []) e[1] = fix(e[0], e[1]); }
  for (const p of b.pr || []) for (const x of p) x[1] = fix(x[0], x[1]);
  for (const d of b.dl || []) d[2] = fix(d[1], d[2]);
  if (b.sm) b.sm[1] = fix(b.sm[0], b.sm[1]);
  for (const k of ["h", "i", "tp", "nx", "qz", "info"]) if (b[k] != null) b[k] = deep(b[k]);
  for (const w of b.w || []){ w[1] = inline(w[1]); for (const e of w[4] || []) e[2] = inline(e[2]); }
}
L[i] = "const DATA=JSON.parse(" + JSON.stringify(JSON.stringify(D)) + ");";
/* NRD (readings of the ※ note words): NRD={…} and Object.assign(NRD,{…}) in data.js and lang.js */
const nrd = t => t.replace(/(NRD=\{|Object\.assign\(NRD,\{)([^}]*)\}/g, (all, h, body) => h + body.replace(/"((?:[^"\\]|\\.)*)"(\s*:\s*)"((?:[^"\\]|\\.)*)"/g, (x, k, sep, v) => '"' + k + '"' + sep + '"' + fix(k, v) + '"') + "}");
fs.writeFileSync(file, nrd(L.join("\n")));
const lj = path.join(path.dirname(file), "lang.js");
if (fs.existsSync(lj)) fs.writeFileSync(lj, nrd(fs.readFileSync(lj, "utf8")));
console.log(code, "readings changed", changed, "· words left as they were (letters and Hangul did not line up)", skipped);
