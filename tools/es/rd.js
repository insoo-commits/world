/* Spanish → Hangul reading (독음) for the SpeakWorld es pack (Central American Spanish: seseo, ll = y). Spaces kept as written.
   Spanish spelling is regular, so the reading comes from rules:
     vowels a 아 · e 에 · i 이 · o 오 · u 우, each vowel its own block (bueno 부에노, gracias 그라시아스); y at the end of a word = 이 (muy 무이)
     b v ㅂ · c ㄲ, before e i ㅅ · ch ㅊ · d ㄷ · f ㅍ · g ㄱ, before e i ㅎ · gue gui ㄱ (guitarra 기따라) · gü 구 · h silent · j ㅎ ·
     k qu ㄲ · l ㄹ (between vowels also on the block before: pelota 뻴로따) · ll y ㅇ+y (calle 까예, yo 요) · m ㅁ · n ㄴ (ㅁ before b p: también 땀비엔) ·
     ñ ㄴ+y (niño 니뇨) · p ㅃ · r rr ㄹ · s z ㅅ · t ㄸ · x ㄱ+ㅅ (México and names in EXC)
     codas: n ㄴ · l ㄹ · m ㅁ · s z 스 · r 르 · d ㄷ (usted 우스뗃) · c k g ㄱ (doctor 독또르) · p b ㅂ · t ㅅ · x ㄱ스 · j (reloj) silent
     a consonant before l or r with a vowel after (tres, plato, gracias) gets 으: 뜨레스, 쁠라또, 그라시아스.
   p t c are not breathy in Spanish, so ㅃ ㄸ ㄲ like the other packs. EXC: names and words said differently from the rules. */
const {tcoda} = require("../core/rdfix.js");   /* final t = ㅅ (textbook readings, RYU 2026-12-17) */
const L = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", M = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ", T = " ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ";
const blk = (l, m, t) => String.fromCharCode(0xAC00 + (L.indexOf(l) * 21 + M.indexOf(m)) * 28 + (t ? T.indexOf(t) : 0));
const VW = {a: "ㅏ", e: "ㅔ", i: "ㅣ", o: "ㅗ", u: "ㅜ"};
const YV = {a: "ㅑ", e: "ㅖ", i: "ㅣ", o: "ㅛ", u: "ㅠ"}, WV = {a: "ㅘ", e: "ㅞ", i: "ㅟ", o: "ㅝ", u: "ㅜ"};
const ON = {b: "ㅂ", d: "ㄷ", f: "ㅍ", g: "ㄱ", h: "ㅎ", k: "ㄲ", l: "ㄹ", m: "ㅁ", n: "ㄴ", p: "ㅃ", r: "ㄹ", s: "ㅅ", t: "ㄸ", C: "ㅊ", Y: "ㅇ", N: "ㄴ", W: "ㅇ"};
const CODA = {n: "ㄴ", l: "ㄹ", m: "ㅁ", d: "ㄷ", k: "ㄱ", g: "ㄱ", p: "ㅂ", b: "ㅂ", t: "ㅌ"};
const EXC = {insu: "인수", av: "아베니다", y: "이", ok: "오께", wifi: "와이파이", whatsapp: "왓츠앱", internet: "인떼르넷", email: "이메일", app: "앱", taxi: "딱시",
  guatemala: "과떼말라", nicaragua: "니까라과", managua: "마나과", méxico: "메히꼬", mexico: "메히꼬", mexicano: "메히까노", corea: "꼬레아", seúl: "서울", seul: "서울",
  xela: "셸라", quetzaltenango: "께살떼낭고", xocomil: "쇼꼬밀", tikal: "띠깔", atitlán: "아띠뜰란", atitlan: "아띠뜰란", chichicastenango: "치치까스떼낭고",
  "dólar": "돌라르", dólares: "돌라레스", usd: "달러", km: "낄로메뜨로", kg: "낄로", cm: "센띠메뜨로", dr: "독또르", dra: "독또라",
  sr: "세뇨르", sra: "세뇨라", hospital: "오스삐딸", hotel: "오뗄", ahorita: "아오리따", ahora: "아오라", huevo: "우에보", huevos: "우에보스",
  kpop: "께이빱", "k-pop": "께이빱", bts: "비띠에스", gps: "헤뻬에세", atm: "아떼에메", sim: "심", hey: "에이", pizza: "삐사", sándwich: "산위치",
  jesús: "헤수스", jesus: "헤수스", unicef: "우니셉", wendy: "웬디", walter: "왈떼르", william: "윌리암", xóchitl: "소치뜰", q: "께", xq: "뽀르께", tqm: "떼 끼에로 무초"};
const bad = new Set();
const deacc = w => w.replace(/[áàâä]/g, "a").replace(/[éèê]/g, "e").replace(/[íìî]/g, "i").replace(/[óòô]/g, "o").replace(/[úù]/g, "u");
/* letters → sound tokens: lower vowels a e i o u, consonants b d f g h k l m n p r s t, C = ch, Y = y/ll glide, N = ñ, W = w glide, X = ks */
function toks(w){
  const o = [];
  for (let i = 0; i < w.length; ){
    const c = w[i], n = w[i + 1] || "", n2 = w[i + 2] || "";
    const V = x => "aeiou".includes(x);
    if (V(c)){ o.push(c); i++; continue; }
    if (c === "ü"){ o.push("u"); i++; continue; }
    if (c === "y"){ if (V(n)) o.push("Y"); else o.push("i"); i++; continue; }
    if (c === "c" && n === "h"){ o.push("C"); i += 2; continue; }
    if (c === "l" && n === "l"){ o.push("Y"); i += 2; continue; }
    if (c === "r" && n === "r"){ o.push("r"); i += 2; continue; }
    if (c === "q" && n === "u"){ o.push("k"); i += 2; continue; }
    if (c === "g" && n === "u" && (n2 === "e" || n2 === "i")){ o.push("g"); i += 2; continue; }
    if (c === "g" && n === "ü"){ o.push("g"); o.push("u"); i += 2; continue; }
    if (c === "c"){ o.push(n === "e" || n === "i" ? "s" : "k"); i++; continue; }
    if (c === "g"){ o.push(n === "e" || n === "i" ? "h" : "g"); i++; continue; }
    if (c === "j"){ o.push("h"); i++; continue; }
    if (c === "h"){ i++; continue; }            /* silent */
    if (c === "z"){ o.push("s"); i++; continue; }
    if (c === "v"){ o.push("b"); i++; continue; }
    if (c === "ñ"){ o.push("N"); i++; continue; }
    if (c === "w"){ o.push("W"); i++; continue; }
    if (c === "x"){ o.push("k"); o.push("s"); i++; continue; }
    if ("bdfklmnprst".includes(c)){ o.push(c); i++; continue; }
    bad.add(w); i++;
  }
  return o;
}
function syl(w){
  const t = toks(w), out = [];
  const isV = x => "aeiou".includes(x);
  for (let i = 0; i < t.length; ){
    const c = t[i];
    if (isV(c)){ out.push({l: "ㅇ", m: VW[c], t: ""}); i++; continue; }
    const nx = t[i + 1];
    if (nx && isV(nx)){
      /* consonant + vowel */
      let m = VW[nx];
      if (c === "Y" || c === "N") m = YV[nx]; else if (c === "W") m = WV[nx];
      const p = out[out.length - 1];
      if (c === "l" && p && p.t === "" && p.l !== undefined && i > 0) p.t = "ㄹ";            /* pelota 뻴로따 */
      out.push({l: ON[c], m, t: ""}); i += 2; continue;
    }
    /* consonant + l/r + vowel: a cluster (tres 뜨레스, plato 쁠라또) */
    if (nx && (nx === "l" || nx === "r") && isV(t[i + 2] || "") && "bdfgkpt".includes(c)){
      out.push({l: ON[c], m: "ㅡ", t: nx === "l" ? "ㄹ" : ""}); i++; continue;
    }
    /* a coda */
    const p = out[out.length - 1];
    const last = i === t.length - 1;
    if (p && p.t === "" && p.l !== undefined){
      if (c === "n" && (nx === "b" || nx === "p" || nx === "m")){ p.t = "ㅁ"; i++; continue; }
      if (c === "s"){ out.push({raw: "스"}); i++; continue; }
      if (c === "r"){ out.push({raw: "르"}); i++; continue; }
      if (c === "f"){ out.push({raw: "프"}); i++; continue; }
      if (c === "h"){ i++; continue; }                                                      /* reloj */
      if (c === "C" || c === "Y" || c === "N" || c === "W"){ out.push({raw: "이"}); i++; continue; }
      if (c === "t" && last){ out.push({raw: "뜨"}); i++; continue; }
      if (c === "k" && nx === "s"){ p.t = "ㄱ"; i++; continue; }
      if (CODA[c]){ p.t = CODA[c]; i++; continue; }
    }
    out.push({l: ON[c] || "ㅇ", m: "ㅡ", t: ""}); i++;
  }
  return out.map(x => x.raw !== undefined ? x.raw : blk(x.l, x.m, x.t)).join("");
}
function word(w0){
  const w = w0.toLowerCase();
  if (EXC[w] !== undefined) return EXC[w];
  const d = deacc(w);
  if (EXC[d] !== undefined) return EXC[d];
  if (/^\d/.test(w)) return w0;
  if (!/^[a-zñü]+$/.test(d)){ bad.add(w0); return w0; }
  return syl(d);
}
const rd = t => String(t).replace(/[A-Za-zÁÉÍÓÚÑÜáéíóúñü]+/g, m => word(m)).replace(/[¿¡“”"]/g, "").replace(/(\S)-(\S)/g, "$1 $2").replace(/\s+/g, " ").trim();
module.exports = {rd: t => tcoda(rd(t)), bad, EXC};
if (require.main === module) for (const a of process.argv.slice(2)) console.log(a, "→", rd(a));
