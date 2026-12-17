/* Greek → Hangul reading (독음) for the SpeakWorld el pack (Modern Greek). Spaces kept as written.
   Modern Greek spelling maps to sounds by rules, so the reading comes from them:
     vowels α 아 · ε αι 에 · ι η υ ει οι υι 이 · ο ω 오 · ου 우; αυ ευ ηυ = 아브 에브 이브, before a voiceless sound or at the end 아프 에프 (ευχαριστώ 에프하리스또)
     β ㅂ(v) · γ ㄱ, before the e/i sounds a y-glide (γεια 야, γιατί 야띠) · δ ㄷ(th in this) · ζ ㅈ · θ ㅆ(th in thin) · κ ㄲ · λ ㄹ (between vowels also
     on the block before: καλά 깔라) · μ ㅁ · ν ㄴ · ξ ㄱ+ㅅ (ταξί 딱시) / 크스 · π ㅃ · ρ ㄹ · σ ς ㅅ · τ ㄸ · φ ㅍ · χ ㅎ · ψ ㅂ+ㅅ / 프스
     μπ ντ γκ: ㅂ ㄷ ㄱ at the start of a word, ㅁㅂ ㄴㄷ ㅇㄱ inside (λάμπα 람바, αντίο 안디오, Αγγλία 앙글리아) · γγ ㅇㄱ · γχ ㅇㅎ · τσ ㅊ · τζ ㅈ
     an unstressed ι/η/ει/οι between a consonant and a vowel is a y-glide only after γ, χ and λ/ν/κ at a word's end syllable is kept full (μια 미아).
   π τ κ are not breathy in Greek, so ㅃ ㄸ ㄲ like the app's other packs. Stress marks are dropped (the voice shows them).
   EXC: names and words said differently from the rules. */
const {tcoda} = require("../core/rdfix.js");   /* final t = ㅅ (textbook readings, RYU 2026-12-17) */
const L = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", M = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ", T = " ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ";
const blk = (l, m, t) => String.fromCharCode(0xAC00 + (L.indexOf(l) * 21 + M.indexOf(m)) * 28 + (t ? T.indexOf(t) : 0));
const VW = {a: "ㅏ", e: "ㅔ", i: "ㅣ", o: "ㅗ", u: "ㅜ"}, YV = {a: "ㅑ", e: "ㅖ", i: "ㅣ", o: "ㅛ", u: "ㅠ"};
/* sound tokens: vowels a e i o u; consonants: p t k b d g (μπ ντ γκ), v f T (θ) D (δ) G (γ) h (χ) s z C (τσ) J (τζ) m n l r N (ŋ) Y (glide) */
const ON = {p: "ㅃ", t: "ㄸ", k: "ㄲ", b: "ㅂ", d: "ㄷ", g: "ㄱ", v: "ㅂ", f: "ㅍ", T: "ㅆ", D: "ㄷ", G: "ㄱ", h: "ㅎ", s: "ㅅ", z: "ㅈ", C: "ㅊ", J: "ㅈ", m: "ㅁ", n: "ㄴ", l: "ㄹ", r: "ㄹ", N: "ㅇ", Y: "ㅇ"};
const CODA = {n: "ㄴ", m: "ㅁ", l: "ㄹ", N: "ㅇ", k: "ㄱ", p: "ㅂ"};
const SYL = {p: "쁘", t: "뜨", k: "끄", b: "브", d: "드", g: "그", v: "브", f: "프", T: "쓰", D: "드", G: "그", h: "흐", s: "스", z: "즈", C: "츠", J: "즈", m: "므", n: "느", l: "르", r: "르", N: "응", Y: "이"};
const EXC = {"ίνσου": "인수", "συγγνώμη": "시그노미", "μίντζι": "민지", "κορέα": "꼬레아", "σεούλ": "서울", "ok": "오케이", "wifi": "와이파이", "sms": "에스엠에스", "atm": "에이티엠", "email": "이메일", "app": "앱",
  "km": "킬로메뜨라", "kg": "킬로", "€": "에브로", "κτελ": "끄뗄"};
for (const k of Object.keys(EXC)){ const v = EXC[k]; delete EXC[k]; EXC[k.toLowerCase().normalize("NFD").replace(/[\u0301]/g, "").normalize("NFC").replace(/ς/g, "σ")] = v; }
const bad = new Set();
const VOICELESS = "θκξπστφχψ";
/* lower case, keep the diaeresis (ϊ ϋ: no digraph), drop the stress mark */
const norm = w => w.toLowerCase().replace(/([άέόή])ι/g, "$1ϊ").replace(/([άέόή])υ/g, "$1ϋ").replace(/ΐ/g, "ϊ").replace(/ΰ/g, "ϋ").normalize("NFD").replace(/[́̀͂̓̔]/g, "").normalize("NFC").replace(/ς/g, "σ");
const FRONT = new Set(["e", "i"]);
function toks(w){
  const o = [], V = x => "aeiou".includes(x);
  /* first pass: letters → vowel/consonant sounds */
  for (let i = 0; i < w.length; ){
    const c = w[i], n = w[i + 1] || "", n2 = w[i + 2] || "";
    const two = c + n;
    if (two === "αι"){ o.push("e"); i += 2; continue; }
    if (two === "ει" || two === "οι" || two === "υι"){ o.push("i"); i += 2; continue; }
    if (two === "ου"){ o.push("u"); i += 2; continue; }
    if ((two === "αυ" || two === "ευ" || two === "ηυ")){ o.push({"α": "a", "ε": "e", "η": "i"}[c]); o.push(!n2 || VOICELESS.includes(n2) ? "f" : "v"); i += 2; continue; }
    if (two === "μπ"){ if (o.length && V(o[o.length - 1])) o.push("m"); o.push("b"); i += 2; continue; }
    if (two === "ντ"){ if (o.length && V(o[o.length - 1])) o.push("n"); o.push("d"); i += 2; continue; }
    if (two === "γκ"){ if (o.length && V(o[o.length - 1])) o.push("N"); o.push("g"); i += 2; continue; }
    if (two === "γγ"){ o.push("N"); o.push("g"); i += 2; continue; }
    if (two === "γχ" || two === "γξ"){ o.push("N"); i++; continue; }
    if (two === "τσ"){ o.push("C"); i += 2; continue; }
    if (two === "τζ"){ o.push("J"); i += 2; continue; }
    if (c === n && "βλμνπτκσρ".includes(c)){ i++; continue; }          /* double letters sound once (άλλο: λ is put on the block before anyway) */
    const S = {"α": "a", "ε": "e", "η": "i", "ι": "i", "ϊ": "i", "υ": "i", "ϋ": "i", "ο": "o", "ω": "o",
      "β": "v", "γ": "G", "δ": "D", "ζ": "z", "θ": "T", "κ": "k", "λ": "l", "μ": "m", "ν": "n", "π": "p", "ρ": "r", "σ": "s", "τ": "t", "φ": "f", "χ": "h"}[c];
    if (S){ o.push(S); i++; continue; }
    if (c === "ξ"){ o.push("k"); o.push("s"); i++; continue; }
    if (c === "ψ"){ o.push("p"); o.push("s"); i++; continue; }
    bad.add(w); i++;
  }
  /* second pass: γ before an e/i sound is a y-glide (γεια 야, γιατί 야띠); i between γ/χ and a vowel joins the vowel (χιόνι 히오니 → kept) */
  const r = [];
  for (let i = 0; i < o.length; i++){
    const c = o[i], n = o[i + 1], n2 = o[i + 2];
    if (c === "G" && FRONT.has(n)){ if (n === "i" && n2 && V(n2)){ r.push("Y"); i++; continue; } r.push("Y"); continue; }
    r.push(c);
  }
  return r;
}
function syl(w){
  const t = toks(w), out = [], isV = x => "aeiou".includes(x);
  for (let i = 0; i < t.length; ){
    const c = t[i];
    if (isV(c)){ out.push({l: "ㅇ", m: VW[c], t: ""}); i++; continue; }
    const nx = t[i + 1];
    if (nx && isV(nx)){
      const m = c === "Y" ? YV[nx] : VW[nx];
      const p = out[out.length - 1];
      if (c === "l" && p && p.t === "" && p.l !== undefined) p.t = "ㄹ";            /* καλά 깔라 */
      out.push({l: ON[c], m, t: ""}); i += 2; continue;
    }
    /* a coda: after a vowel block, before another consonant or at the end */
    const p = out[out.length - 1];
    if (p && p.t === "" && p.l !== undefined && CODA[c] && !(c === "k" && nx === "r") && !(c === "p" && (nx === "r" || nx === "l")) && !(c === "n" && nx === undefined && false)){
      if ((c === "k" || c === "p") && nx !== "s" && nx !== "t" && nx !== "T"){ out.push({raw: SYL[c]}); i++; continue; }
      p.t = CODA[c]; i++; continue;
    }
    /* a consonant before l + vowel: 그 + ㄹ (Αγγλία 앙글리아); κ π before σ at a syllable start: 크 프 (ξέρω 크세로, ψωμί 프소미) */
    if (nx === "l" && isV(t[i + 2] || "")){ const s0 = SYL[c] || "으"; out.push({raw: String.fromCharCode(s0.charCodeAt(0) + 8)}); i++; continue; }
    if ((c === "k" || c === "p") && nx === "s"){ out.push({raw: c === "k" ? "크" : "프"}); i++; continue; }
    out.push({raw: SYL[c] || "으"}); i++;
  }
  return out.map(x => x.raw !== undefined ? x.raw : blk(x.l, x.m, x.t)).join("");
}
function word(w0){
  const w = norm(w0);
  if (EXC[w] !== undefined) return EXC[w];
  if (/^[\d.,:%€]+$/.test(w0)) return w0;
  if (!/^[α-ωϊϋ]+$/.test(w)){ if (/[a-z]/i.test(w0)) return w0; bad.add(w0); return w0; }
  return syl(w);
}
const rd = t => String(t).replace(/[A-Za-zͰ-Ͽἀ-῿]+/g, m => word(m)).replace(/[«»“”";·]/g, m => m === ";" ? "?" : m === "·" ? "," : "").replace(/(\S)-(\S)/g, "$1 $2").replace(/\s+/g, " ").trim();
module.exports = {rd: t => tcoda(rd(t)), bad, EXC};
if (require.main === module) for (const a of process.argv.slice(2)) console.log(a, "→", rd(a));
