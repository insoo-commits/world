/* Japanese readings for the ja pack: kana and 한글 독음, from the word cache tools/ja/src/yomi.json.
   The cache is made by tools/ja/yomi.py (fugashi + unidic-lite words, corrected by tools/ja/src/yomifix.txt); this file needs no packages.
   rd(text)  -> the reading line shown in the app: "かな · 한글" when the text has kanji (わたしは かんこくじんです。 · 와타시와 캉코쿠진데스.), only 한글 when it has none
   kana(text), ko(text) -> the two parts;  toks(text) -> [[surface, kana, dictionary form, class, new piece], …]
   A text that is not in the cache goes to `need` (build.js writes them to /tmp/ja-need.json; run python3 tools/ja/yomi.py, then build again).

   한글 독음 rules (as Korean textbooks write Japanese, real sound first):
   - k t p = ㅋ ㅌ ㅍ everywhere, g d b = ㄱ ㄷ ㅂ, so か/が, た/だ stay apart (かき 카키, かぎ 카기); つ 츠, ち 치, ず·づ 즈, す 스
   - a long vowel is "-" (おかあさん 오카-상, せんせい 센세-, コーヒー 코-히-); not at a word border (音を 오토오), not the verb ending う (思う 오모우), not the ending い of adjectives (おいしい 오이시이)
   - っ = ㅅ (きって 킷테); ん = ㅇ before k g, ㅁ before p b m, ㄴ elsewhere (げんき 겡키, さんぽ 삼포, ほん 혼), さん after a name 상
   - particles は 와, へ 에, を 오; spacing as in the kana line (문절, like Korean). */
const fs = require("fs"), path = require("path");
const CACHE = path.join(__dirname, "src/yomi.json");
let C = {}; try { C = JSON.parse(fs.readFileSync(CACHE, "utf8")); } catch (e) {}
const need = new Set(), bad = new Set();
const KAN = /[㐀-鿿々〇]/, JA = /[ぁ-ゖァ-ヺー㐀-鿿々〇]/;
const norm = s => String(s).replace(/\s+/g, " ").trim();
function toks(text){ const t = norm(text); if (!JA.test(t)) return [[t, t, t, "", 1]]; const c = C[t]; if (!c){ need.add(t); return null; } return c; }

/* ---------- kana -> sounds ---------- */
const ROW = {"": "あいうえお", k: "かきくけこ", g: "がぎぐげご", s: "さしすせそ", z: "ざじずぜぞ", t: "たちつてと", d: "だぢづでど", n: "なにぬねの", h: "はひふへほ", b: "ばびぶべぼ", p: "ぱぴぷぺぽ", m: "まみむめも", y: "や ゆ よ", r: "らりるれろ", w: "わ   を"};
const M = {}; for (const c in ROW) [...ROW[c]].forEach((k, i) => { if (k !== " ") M[k] = [c, "aiueo"[i]]; });
M["を"] = ["", "o"]; M["ゔ"] = ["b", "u"]; M["ヴ"] = ["b", "u"]; M["ゐ"] = ["", "i"]; M["ゑ"] = ["", "e"];
const SM = {"ぁ": "a", "ぃ": "i", "ぅ": "u", "ぇ": "e", "ぉ": "o"}, SY = {"ゃ": "ya", "ゅ": "yu", "ょ": "yo"};
const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", JUNG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ", JF = {"": 0, "ㄴ": 4, "ㅁ": 16, "ㅅ": 19, "ㅇ": 21};
const H = (c, v, f) => String.fromCharCode(0xAC00 + (CHO.indexOf(c) * 21 + JUNG.indexOf(v)) * 28 + JF[f || ""]);
const CK = {"": "ㅇ", k: "ㅋ", g: "ㄱ", s: "ㅅ", z: "ㅈ", t: "ㅌ", d: "ㄷ", n: "ㄴ", h: "ㅎ", b: "ㅂ", p: "ㅍ", m: "ㅁ", y: "ㅇ", r: "ㄹ", w: "ㅇ", c: "ㅊ"};
const VK = {a: "ㅏ", i: "ㅣ", u: "ㅜ", e: "ㅔ", o: "ㅗ", ya: "ㅑ", yu: "ㅠ", yo: "ㅛ", wa: "ㅘ", wi: "ㅟ", we: "ㅞ", wo: "ㅝ"};
const hira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
/* kana string -> list of {c, v} | "N" | "Q" | "-" */
function sounds(k){
  if (k.includes("'")) return k.split("'").flatMap((q, z) => sounds(q).map((x, i) => z && i === 0 && typeof x === "object" ? {...x, nl: 1} : x));
  const o = []; const s = [...hira(k)];
  for (let i = 0; i < s.length; i++){
    const x = s[i], y = s[i + 1];
    if (x === "ん"){ o.push("N"); continue; } if (x === "っ"){ o.push("Q"); continue; } if (x === "ー"){ o.push("-"); continue; }
    const m = M[x]; if (!m){ if (SM[x]) { o.push({c: "", v: SM[x]}); continue; } if (SY[x]){ o.push({c: "", v: SY[x]}); continue; } o.push({raw: x}); if (!/[、。？！「」（）〜～…・\s.,?!A-Za-z0-9가-힣:;()·/+→“”‘’'"%-]/.test(x)) bad.add(x); continue; }
    let [c, v] = m;
    if (y && SY[y]){ i++; let w = SY[y]; if (c === "z" || c === "d" && x === "ぢ"){ c = "z"; w = w[1]; } else if (c === "t"){ c = "c"; w = w[1]; } else if (c === "d" && x === "で") { c = "d"; } o.push({c, v: w}); continue; }
    if (y && SM[y]){ i++; const e = SM[y];
      if (x === "ふ"){ o.push({c: "p", v: e}); continue; }                                   /* カフェ 카페, ファン 판 */
      if (x === "う"){ o.push({c: "", v: "w" + e}); continue; }
      if (x === "て" || x === "と"){ o.push({c: "t", v: e}); continue; } if (x === "で" || x === "ど"){ o.push({c: "d", v: e}); continue; }
      if (x === "し"){ o.push({c: "s", v: e, sy: 1}); continue; } if (x === "ち"){ o.push({c: "c", v: e}); continue; } if (x === "じ"){ o.push({c: "z", v: e}); continue; }
      if (x === "ゔ" || x === "ヴ"){ o.push({c: "b", v: e}); continue; }
      o.push({c, v}); i--; s[i + 1] = {a: "あ", i: "い", u: "う", e: "え", o: "お"}[e]; continue; }
    if (x === "ち") c = "c"; if (x === "つ"){ o.push({c: "c", v: "eu"}); continue; } if (x === "す"){ o.push({c: "s", v: "eu"}); continue; } if (x === "ず" || x === "づ"){ o.push({c: "z", v: "eu"}); continue; }
    if (x === "ぢ") c = "z";
    if (c === "y") { c = ""; v = "y" + v; } if (c === "w"){ c = ""; v = "w" + v; }
    o.push({c, v, k: x});
  }
  return o;
}
const jv = s => s.sy ? {e: "ㅖ", a: "ㅑ", u: "ㅠ", o: "ㅛ"}[s.v] || VK[s.v] : s.v === "eu" ? "ㅡ" : VK[s.v];
/* one word -> hangul pieces; word borders stop the long vowel */
function word(S, tail){
  /* S: sounds with .b = first sound of a token that must not lengthen the one before */
  const out = [];
  for (let i = 0; i < S.length; i++){
    const x = S[i], pv = S[i - 1];
    if (x === "-"){ out.push("-"); continue; }
    if (x === "N" || x === "Q"){
      const nx = S[i + 1], c = nx && nx.c !== undefined && !(nx.b && x === "N") ? nx.c : null;   /* ん changes only inside a word: さんぽ 삼포, but 去年まで 쿄넨마데 */
      const f = x === "Q" ? "ㅅ" : c === null ? "ㄴ" : c === "k" || c === "g" ? "ㅇ" : c === "p" || c === "b" || c === "m" ? "ㅁ" : "ㄴ";
      const l = out[out.length - 1];
      if (l && /[가-힣]/.test(l) && (l.charCodeAt(0) - 0xAC00) % 28 === 0) out[out.length - 1] = String.fromCharCode(l.charCodeAt(0) + JF[f]);
      else if (l === "-") out.push(x === "Q" ? "ㅅ" : c === "k" || c === "g" ? "응" : c === "p" || c === "b" || c === "m" ? "음" : "ㄴ");
      else out.push(x === "Q" ? "ㅅ" : "응");
      continue;
    }
    if (x.raw !== undefined){ out.push(x.raw); continue; }
    if (x.c === "" && !x.b && !x.nl && pv && pv.v !== undefined && x.k && !x.w){
      const a = pv.v.slice(-1) === "u" && pv.v === "eu" ? "u" : pv.v.slice(-1);
      if ((a === x.v && !(x.v === "i" && x.adj)) || (a === "e" && x.v === "i") || (a === "o" && x.v === "u")){ out.push("-"); S[i] = {...x, v: a, lng: 1, k: ""}; continue; }
    }
    out.push(H(CK[x.c], jv(x)));
  }
  return out.join("");
}
/* おかあさん 오카-ㄴ… : ん after a long vowel joins the long syllable: カーン 캉-? we write 라-멘, チェーン 체-ㄴ -> 첸- */
const fixlong = s => s.replace(/([가-힣])-(ㄴ|응|음|ㅅ)/g, (m, a, f) => String.fromCharCode(a.charCodeAt(0) + JF[{"ㄴ": "ㄴ", "응": "ㅇ", "음": "ㅁ", "ㅅ": "ㅅ"}[f]]) + "-");
const PUN = {"、": ",", "。": ".", "？": "?", "！": "!", "「": "‘", "」": "’", "（": "(", "）": ")", "・": "·", "〜": "~", "～": "~"};
const punc = s => [...s].map(c => PUN[c] || c).join("");
function pieces(T){ const P = []; for (const w of T){ if (w[4] || !P.length) P.push([w]); else P[P.length - 1].push(w); } return P; }
const tidy = s => s.replace(/\s+/g, " ").replace(/ ([,.?!:;)’、。？！」）])/g, "$1").replace(/([(‘「（]) /g, "$1").trim();
function kana(text){
  const T = toks(text); if (!T) return "?";
  return tidy(pieces(T).map(p => p.map(w => w[1].replace(/'/g, "")).join("")).join(" ")).replace(/([、。？！]) /g, "$1 ");
}
function ko(text){
  const T = toks(text); if (!T) return "?";
  const o = pieces(T).map(p => {
    let S = [], san = -1;
    p.forEach(([s, k, b, c], n) => {
      let kk = k;
      if (c === "p" && s === "は" || /^(こんにちは|こんばんは|では|それでは|には|とは|または|あるいは)$/.test(s)) kk = k.replace(/は$/, "わ");
      if (c === "p" && s === "へ") kk = "え"; if (c === "p" && s === "を") kk = "お";
      if (kk === "こんばんわ"){ S.push({raw: "콤방와"}); return; }
      if (kk === "うん" || kk === "ううん"){ S.push({raw: kk === "うん" ? "응" : "우웅"}); return; }
      if (kk.includes(" ")){ kk.split(" ").forEach((q, z) => { if (z) S.push({raw: " "}); sounds(q).forEach((x, i) => S.push(typeof x === "object" ? {...x, b: i === 0} : x)); }); return; }
      const W = sounds(kk);
      W.forEach((x, i) => { if (typeof x !== "object") return; const y = {...x}; W[i] = y;
        if (i === 0 && !(c === "x" && /^う/.test(s))) y.b = 1;                                /* 行こ+う 이코-, でしょ+う 데쇼- ; else a new word does not lengthen */
        if (c === "V" && i === W.length - 1) y.nl = 1;
        if (c === "a" && x.k === "い" && /い$/.test(s) && i === W.length - 1) y.nl = 1; });
      if ((s === "さん" && c === "s") || /さん$/.test(s) && c !== "n" || /(とう|かあ|にい|ねえ|じい|ばあ|くさん$|おじ|おば|むす[めこ]|こ|みな|おく|やま)さん$/.test(k) && /さん$/.test(k) && !/[産山散]$/.test(s)){ const l = W.length - 1; if (W[l] === "N") W[l] = "NG"; }
      S.push(...W);
    });
    S = S.map((x, i) => x === "NG" ? "N!" : x);
    const NGi = S.map((x, i) => x === "N!" ? i : -1).filter(i => i >= 0);
    S = S.map(x => x === "N!" ? "N" : x);
    /* さん -> 상 whatever follows */
    const S2 = []; S.forEach((x, i) => S2.push(x)); let str = "";
    if (NGi.length){ let a = 0; for (const g of NGi){ str += word(S.slice(a, g)); const l = str.slice(-1); str = str.slice(0, -1) + (/[가-힣]/.test(l) ? String.fromCharCode(l.charCodeAt(0) + 21) : l + "응"); a = g + 1; } str += word(S.slice(a)); }
    else str = word(S);
    return fixlong(str);
  }).join(" ");
  return tidy(punc(o)).replace(/([,.?!]) ?/g, "$1 ").replace(/ ([,.?!’)])/g, "$1").trim();
}
const rd = text => { const b = ko(text); if (!KAN.test(text)) return b; const a = kana(text); return a + " · " + b; };
module.exports = {rd, kana, ko, toks, need, bad, CACHE, KAN, JA};
