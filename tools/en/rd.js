/* English → Hangul reading (독음) for the SpeakWorld en pack (American English). Spaces kept as written.
   English spelling does not tell the sound, so the reading comes from the pronunciation in the CMU Pronouncing Dictionary
   (tools/en/cmu.json: only the words the pack uses; refresh with python3 tools/en/cmu.py after adding sentences), turned into Hangul:
     vowels AA 아 · AE 애 · AH 어 · AO 오 · EH 에 · ER 어 · IH IY 이 · UH UW 우 · AY 아이 · AW 아우 · EY 에이 · OW 오 · OY 오이
     y + vowel ㅑ ㅕ ㅛ ㅠ ㅖ (you 유), w + vowel ㅘ ㅝ ㅞ ㅟ (one 원), sh + vowel 샤 셔 쇼 슈 셰 시
     b ㅂ · ch ㅊ · d dh ㄷ · f p ㅍ · g ㄱ · h ㅎ · j zh z ㅈ · k ㅋ · l r ㄹ · m ㅁ · n ㄴ · s ㅅ · t ㅌ · th ㅆ · v ㅂ
     codas: m n ng l always (ㅁ ㄴ ㅇ ㄹ); p t k b g after a short vowel (ㅂ ㅅ ㄱ ㅂ ㄱ: stop 스탑, hot 핫, back 백); else 으 (스 즈 프 브 드 트 크),
     sh ch j → 시 치 지; ts → 츠, dz → 즈; l between vowels also on the block before (hello 헬로, please 플리즈);
     r after a vowel: 어 after e i u ai au ei (where 웨어, here 히어, tour 투어), nothing after a o er (car 카, for 포).
   EXC: names, abbreviations and words where the dictionary schwa reads badly; written by the same closed-syllable rules (good 굳, water 워러). */
const fs = require("fs"), path = require("path");
const CMU = JSON.parse(fs.readFileSync(path.join(__dirname, "cmu.json"), "utf8"));
const L = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", M = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ", T = " ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ";
const blk = (l, m, t) => String.fromCharCode(0xAC00 + (L.indexOf(l) * 21 + M.indexOf(m)) * 28 + (t ? T.indexOf(t) : 0));
const EXC = {out: "아웉", about: "어바웉", good: "굳", "doesn't": "더즌트", people: "피플", kilometer: "킬로미터", kilometers: "킬로미터즈", visa: "비자", on: "안",
  today: "투데이", tomorrow: "투모로우", together: "투게더", tonight: "투나잇", kitchen: "키친", message: "메시지", messages: "메시지즈", dishes: "디시즈",
  coffees: "커피즈", bags: "백스", but: "벝", what: "왙", "didn't": "디든트", "isn't": "이즌트", "wasn't": "워즌트", "won't": "원트", about_: "", ugali: "우갈리", busan: "부산", clothesline: "클로우즈라인", adobo: "아도보", ochieng: "오치엥", thx: "땡스", pls: "플리즈", btw: "바이 더 웨이", tmrw: "투모로", moresby: "모어즈비",
  taglish: "태글리시", hinglish: "힝글리시", pidgin: "피진", taka: "타카", kina: "키나", cedi: "세디", kwacha: "콰차", lakh: "락", crore: "크로어", visayas: "비사야스",
  ballpen: "볼펜", viand: "바이언드", rickshaw: "릭쇼", prepone: "프리폰", aunty: "앤티", nadi: "난디", insu: "인수", ok: "오케이", okay: "오케이", wifi: "와이파이", "wi-fi": "와이파이", sorry: "쏘리", coffee: "커피", hot: "핱", not: "낱", what: "왙", got: "같",
  hello: "헬로", salamat: "살라맛", between: "비트윈", liquid: "리퀻", liquids: "리퀴즈", every: "에브리", sweet: "스윝", slowly: "슬로울리", clothes: "클로우즈", mwangi: "음왕기", could: "쿧", would: "욷", should: "슏", grace: "그레이스", joseph: "조셉", priya: "프리야", amina: "아미나", daniel: "대니얼", jun: "준", minji: "민지", korea: "코리아", korean: "코리안", seoul: "서울",
  manila: "마닐라", cebu: "세부", nairobi: "나이로비", kenya: "케냐", uganda: "우간다", kampala: "캄팔라", philippines: "필리핀스", filipino: "필리피노",
  india: "인디아", fiji: "피지", ghana: "가나", tanzania: "탠저니아", zambia: "잠비아", jeepney: "지프니", tricycle: "트라이시클", matatu: "마타투", boda: "보다",
  peso: "페소", pesos: "페소스", shilling: "실링", shillings: "실링스", rupee: "루피", rupees: "루피스", usd: "유에스디", atm: "에이티엠", gps: "지피에스",
  sim: "씸", app: "앱", apps: "앱스", email: "이메일", online: "온라인", wifi_: "", id: "아이디", pm: "피엠", am: "에이엠", "a.m": "에이엠", "p.m": "피엠",
  passport: "패스포트", "o'clock": "어클락", "it's": "잇츠", "that's": "댓츠", "what's": "왓츠", "let's": "렛츠", "there's": "데어즈", "here's": "히어즈",
  cr: "씨아르", comfort: "컴퍼트", ma: "맘", "ma'am": "맴", toilet: "토일맅", hi: "하이", bye: "바이", thanks: "땡스", thank: "땡크", everyone: "에브리원", to: "투", the: "더",
  a: "어", an: "언", of: "어브", and: "앤드", or: "오어", for: "포", your: "유어", you: "유", "you're": "유어", are: "아", our: "아워", hour: "아워", hours: "아워즈",
  water: "워러", bottle: "바를", little: "리를", better: "베러", later: "레이러", ticket: "티킽", tickets: "티킷츠", pocket: "파킽", market: "마킽", basket: "배스킽",
  medicine: "메디슨", hospital: "하스피를", doctor: "닥터", clinic: "클리닉", taxi: "택씨", bus: "버스", hotel: "호텔", menu: "메뉴", restaurant: "레스토랑", cafe: "카페",
  check: "첵", "check-in": "체킨", "check-out": "체카웉", "t-shirt": "티셔츠", "t-shirts": "티셔츠", "e-mail": "이메일", "re-": "리", tv: "티비", ac: "에이씨", "a/c": "에이씨",
  kpop: "케이팝", "k-pop": "케이팝", bts: "비티에스", "kimchi": "김치", bibimbap: "비빔밥", "uber": "우버", grab: "그랩", gcash: "지캐시", "m-pesa": "엠페사", mpesa: "엠페사",
  whatsapp: "왓츠앱", facebook: "페이스북", youtube: "유튜브", google: "구글", instagram: "인스타그램", "covid": "코비드", ors: "오아르에스", ngo: "엔지오", ngos: "엔지오스",
  unicef: "유니세프", sms: "에스엠에스", wi: "와이", "x-ray": "엑쓰레이", eta: "이티에이", asap: "에이샙", diy: "디아이와이", fyi: "에프와이아이", mr: "미스터", mrs: "미시즈", ms: "미즈", dr: "닥터"};
const bad = new Set();
const VO = {AA: ["ㅏ"], AE: ["ㅐ"], AH: ["ㅓ"], AO: ["ㅗ"], EH: ["ㅔ"], ER: ["ㅓ"], IH: ["ㅣ"], IY: ["ㅣ"], UH: ["ㅜ"], UW: ["ㅜ"],
  AY: ["ㅏ", "ㅣ"], AW: ["ㅏ", "ㅜ"], EY: ["ㅔ", "ㅣ"], OW: ["ㅗ"], OY: ["ㅗ", "ㅣ"]};
const YV = {"ㅏ": "ㅑ", "ㅓ": "ㅕ", "ㅗ": "ㅛ", "ㅜ": "ㅠ", "ㅔ": "ㅖ", "ㅐ": "ㅒ", "ㅣ": "ㅣ"};
const WV = {"ㅏ": "ㅘ", "ㅓ": "ㅝ", "ㅗ": "ㅝ", "ㅜ": "ㅜ", "ㅔ": "ㅞ", "ㅐ": "ㅙ", "ㅣ": "ㅟ"};
const ON = {B: "ㅂ", CH: "ㅊ", D: "ㄷ", DH: "ㄷ", F: "ㅍ", G: "ㄱ", HH: "ㅎ", JH: "ㅈ", K: "ㅋ", L: "ㄹ", M: "ㅁ", N: "ㄴ", NG: "ㅇ", P: "ㅍ", R: "ㄹ", S: "ㅆ", SH: "ㅅ", T: "ㅌ", TH: "ㅆ", V: "ㅂ", Z: "ㅈ", ZH: "ㅈ", Y: "ㅇ", W: "ㅇ", FL: "ㄹ"};
const ALONE = {SH: "시", CH: "치", JH: "지", ZH: "지", Y: "이", W: "우", TH: "스"};
const BARE = {S: "ㅅ", FL: "ㅌ"};   /* s or flap t with no vowel after it */
/* RYU 2026-12-05: closer to the real (American) sound. Stops after a vowel close the syllable: t ㅌ (eat 잍; ㅅ before another consonant: football 풋볼),
   d ㄷ (good 굳), k g ㄱ (sick 씩), p b ㅂ (sleep 슬립), also after long vowels; s before a vowel ㅆ (sick 씩, see 씨); s + p t k → ㅃ ㄸ ㄲ (stop 스땁);
   t between a vowel (or r) and an unstressed vowel = American flap ㄹ (water 워러, better 베러); t d not after r (word 워드, heart 하트; sharp 샵 park 팍 keep p k). */
const TENSE = {P: "ㅃ", T: "ㄸ", K: "ㄲ"};
const isV = p => !!(p && VO[p]);
function syl(ph0){
  /* ph0 with stress digits; mark flap t */
  const ph = ph0.map((x, i) => {
    const b = x.replace(/\d/g, "");
    if (b === "T" && i > 0 && i < ph0.length - 1){
      const pv = ph0[i - 1].replace(/\d/g, ""), nx = ph0[i + 1];
      if ((isV(pv) || pv === "R") && /0$/.test(nx) && isV(nx.replace(/\d/g, ""))) return "FL";
    }
    return b;
  });
  const out = [];   /* {l, m, t, v: phoneme of the vowel} */
  const last = () => out[out.length - 1];
  let afterR = false;
  for (let i = 0; i < ph.length; ){
    const c = ph[i], n1 = ph[i + 1], n2 = ph[i + 2];
    if (isV(c)){
      const vs = VO[c]; out.push({l: "ㅇ", m: vs[0], t: "", v: c}); for (const x of vs.slice(1)) out.push({l: "ㅇ", m: x, t: "", v: c + "2"});
      afterR = c === "ER"; i++; continue;
    }
    /* r after a vowel */
    if (c === "R" && out.length && !isV(n1) && !(n1 === "Y" || n1 === "W")){
      const p = last(); if (!p.t && !["AA", "AO", "ER", "AH", "OW"].includes((p.v || "").replace("2", ""))) out.push({l: "ㅇ", m: "ㅓ", t: ""}); afterR = true; i++; continue;
    }
    /* consonant (+ glide) + vowel */
    let g = null, j = i + 1;
    if ((n1 === "Y" || (n1 === "W" && (c === "K" || c === "G" || c === "HH"))) && isV(n2) && c !== "Y" && c !== "W"){ g = n1; j = i + 2; }
    if (isV(ph[j])){
      const vs = VO[ph[j]]; let m = vs[0];
      const glide = g || (c === "Y" ? "Y" : c === "W" ? "W" : (c === "SH" ? "Y" : null));
      if (glide === "Y") m = YV[m] || m; else if (glide === "W") m = WV[m] || m;
      if (c === "L"){ const p = last(); if (p && !p.t && p.l !== undefined) p.t = "ㄹ"; }
      let l = ON[c];
      if (TENSE[c] && ph[i - 1] === "S" && (i === 1 || !isV(ph[i - 2]))) l = TENSE[c];
      out.push({l, m, t: "", v: ph[j]}); for (const x of vs.slice(1)) out.push({l: "ㅇ", m: x, t: "", v: ph[j] + "2"});
      afterR = ph[j] === "ER"; i = j + 1; continue;
    }
    /* a consonant with no vowel after it */
    const p = last();
    if (c === "T" && n1 === "S" && !isV(n2)){ out.push({raw: "츠"}); afterR = false; i += 2; continue; }
    if (c === "D" && n1 === "Z"){ out.push({raw: "즈"}); afterR = false; i += 2; continue; }
    if (p && p.l !== undefined && p.v && !p.t){
      if (c === "M"){ p.t = "ㅁ"; i++; continue; }
      if (c === "N"){ p.t = "ㄴ"; i++; continue; }
      if (c === "NG"){ p.t = "ㅇ"; i++; continue; }
      if (c === "L"){ p.t = "ㄹ"; i++; continue; }
      if (n1 !== "L" && n1 !== "R"){
        if (c === "P" || c === "B"){ p.t = "ㅂ"; i++; continue; }
        if (c === "K" || c === "G"){ p.t = "ㄱ"; i++; continue; }
      }
      if (!afterR && n1 !== "L" && n1 !== "R"){
        if (c === "T"){ p.t = n1 ? "ㅅ" : "ㅌ"; i++; continue; }
        if (c === "D"){ p.t = "ㄷ"; i++; continue; }
      }
    }
    afterR = false;
    if (ALONE[c]){ out.push({raw: ALONE[c]}); i++; continue; }
    out.push({l: BARE[c] || ON[c] || "ㅇ", m: "ㅡ", t: ""}); i++;
  }
  return out.map(x => x.raw !== undefined ? x.raw : blk(x.l, x.m, x.t)).join("");
}
const cmu = w => syl(CMU[w].split(" "));
function word(w0){
  const w = w0.toLowerCase().replace(/[’]/g, "'").replace(/^'+|'+$/g, "");
  if (!w) return "";
  if (EXC[w] !== undefined) return EXC[w];
  if (/^\d/.test(w)) return w0;
  if (CMU[w]) return cmu(w);
  /* plural/possessive of a known word */
  const b = w.replace(/'s$/, "").replace(/s$/, "");
  if (b !== w && (CMU[b] || EXC[b])){ const r = EXC[b] || cmu(b); return r + (/[ㅅㅈ스즈시치지]$/.test(r) ? "이즈" : "스"); }
  bad.add(w0); return w0;
}
/* how are you → 하 와 유: a word ending in the ow sound (AW) runs into a next word that starts with a vowel */
const endsAW = w => { const k = w.toLowerCase().replace(/[’]/g, "'"); return EXC[k] === undefined && CMU[k] && /AW\d$/.test(CMU[k]); };
function link(a, b){
  const c = b.charCodeAt(0) - 0xAC00; if (c < 0 || c > 11171 || !a.endsWith("우") || a.length < 2) return null;
  const li = Math.floor(c / 588), mi = Math.floor(c % 588 / 28), ti = c % 28;
  if (L[li] !== "ㅇ" || !WV[M[mi]] || M[mi] === "ㅜ") return null;
  return [a.slice(0, -1), blk("ㅇ", WV[M[mi]], ti ? T[ti] : "") + b.slice(1)];
}
const RE = /[A-Za-z][A-Za-z'’]*(?:[-/.][A-Za-z]+)*/g;
const one = m => EXC[m.toLowerCase()] !== undefined ? EXC[m.toLowerCase()] : m.split(/[-/]/).map(word).join(" ");
const rd = t => {
  const s = String(t), parts = []; let k = 0;
  for (const x of s.matchAll(RE)){ parts.push(s.slice(k, x.index)); parts.push({en: x[0], r: one(x[0])}); k = x.index + x[0].length; }
  parts.push(s.slice(k));
  for (let i = 1; i + 2 < parts.length; i += 2){
    if (parts[i + 1] !== " " || !endsAW(parts[i].en)) continue;
    const z = link(parts[i].r, parts[i + 2].r); if (z){ parts[i].r = z[0]; parts[i + 2].r = z[1]; }
  }
  return parts.map(x => typeof x === "string" ? x : x.r).join("").replace(/[“”"]/g, "").replace(/\s+/g, " ").trim();
};
module.exports = {rd, bad, EXC};
if (require.main === module){ for (const a of process.argv.slice(2)) console.log(a, "→", rd(a)); if (bad.size) console.log("unknown:", [...bad].join(" ")); }
