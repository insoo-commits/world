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
const EXC = {shopping: "쇼핑", laptop: "랩톱", stopped: "스톱트", stop: "스톱", stops: "스톱스", "bus stop": "버스 스톱", shop: "숍", shops: "숍스", top: "톱", live: "리브", read: "리드", close: "클로즈", use: "유즈", minute: "미닡", minutes: "미닛츠", because: "비코즈", goodbye: "굳바이", "good-bye": "굳바이", was: "워즈", does: "다즈", half: "하프", excuse: "익스큐즈", out: "아웃", about: "어바웃", good: "굳", "doesn't": "다즌트", people: "피플", kilometer: "킬로미터", kilometers: "킬로미터즈", visa: "비자", on: "안",
  today: "투데이", tomorrow: "투마로", together: "투게더", tonight: "투나잇", kitchen: "키친", message: "메시지", messages: "메시지즈", dishes: "디시즈",
  coffees: "커피즈", bags: "백스", but: "벝", what: "왙", "didn't": "디든트", "isn't": "이즌트", "wasn't": "워즌트", "won't": "원트", about_: "", ugali: "우갈리", busan: "부산", clothesline: "클로우즈라인", adobo: "아도보", ochieng: "오치엥", thx: "땡스", pls: "플리즈", btw: "바이 더 웨이", tmrw: "투모로", moresby: "모어즈비",
  taglish: "태글리시", hinglish: "힝글리시", pidgin: "피진", taka: "타카", kina: "키나", cedi: "세디", kwacha: "콰차", lakh: "락", crore: "크로어", visayas: "비사야스",
  ballpen: "볼펜", viand: "바이언드", rickshaw: "릭쇼", prepone: "프리폰", aunty: "앤티", nadi: "난디", insu: "인수", ok: "오케이", okay: "오케이", wifi: "와이파이", "wi-fi": "와이파이", sorry: "쏘리", coffee: "커피", hot: "핱", not: "낱", what: "왙", got: "같",
  hello: "헬로", salamat: "살라맛", between: "비트윈", liquid: "리퀴드", liquids: "리퀴즈", every: "에브리", sweet: "스윝", slowly: "슬로울리", clothes: "클로우즈", mwangi: "음왕기", could: "쿠드", would: "우드", should: "슈드", grace: "그레이스", joseph: "조셉", priya: "프리야", amina: "아미나", daniel: "대니얼", jun: "준", minji: "민지", korea: "코리아", korean: "코리안", seoul: "서울",
  manila: "마닐라", cebu: "세부", nairobi: "나이로비", kenya: "케냐", uganda: "우간다", kampala: "캄팔라", philippines: "필리핀스", filipino: "필리피노",
  india: "인디아", fiji: "피지", ghana: "가나", tanzania: "탠저니아", zambia: "잠비아", jeepney: "지프니", tricycle: "트라이시클", matatu: "마타투", boda: "보다",
  peso: "페소", pesos: "페소스", shilling: "실링", shillings: "실링스", rupee: "루피", rupees: "루피스", usd: "유에스디", atm: "에이티엠", gps: "지피에스",
  sim: "씸", app: "앱", apps: "앱스", email: "이메일", online: "온라인", wifi_: "", id: "아이디", pm: "피엠", am: "에이엠", "a.m": "에이엠", "p.m": "피엠",
  passport: "패스포트", "o'clock": "어클락", "it's": "잇츠", "that's": "댓츠", "what's": "왓츠", "let's": "렛츠", "there's": "데어즈", "here's": "히어즈",
  cr: "씨아르", comfort: "컴퍼트", ma: "맘", "ma'am": "맴", toilet: "토일렡", hi: "하이", bye: "바이", thanks: "땡스", thank: "땡크", everyone: "에브리원", to: "투", the: "더",
  a: "어", an: "언", of: "오브", and: "앤드", or: "오어", for: "퍼", your: "유어", you: "유", "you're": "유어", are: "아", our: "아워", hour: "아워", hours: "아워즈",
  water: "워러", bottle: "바를", little: "리를", better: "베러", later: "레이러", ticket: "티켙", tickets: "티켓츠", pocket: "파켙", market: "마켙", basket: "배스켙",
  medicine: "메디슨", hospital: "하스피를", doctor: "닥터", clinic: "클리닉", taxi: "택씨", bus: "버스", hotel: "호텔", menu: "메뉴", restaurant: "레스토랑", cafe: "카페",
  check: "첵", "check-in": "체킨", "check-out": "체카웃", "t-shirt": "티셔츠", "t-shirts": "티셔츠", "e-mail": "이메일", "re-": "리", tv: "티비", ac: "에이씨", "a/c": "에이씨",
  kpop: "케이팝", "k-pop": "케이팝", bts: "비티에스", "kimchi": "김치", bibimbap: "비빔밥", "uber": "우버", grab: "그랩", gcash: "지캐시", "m-pesa": "엠페사", mpesa: "엠페사",
  whatsapp: "왓츠앱", facebook: "페이스북", youtube: "유튜브", google: "구글", instagram: "인스타그램", "covid": "코비드", ors: "오아르에스", ngo: "엔지오", ngos: "엔지오스",
  unicef: "유니세프", sms: "에스엠에스", wi: "와이", "x-ray": "엑쓰레이", eta: "이티에이", asap: "에이샙", diy: "디아이와이", fyi: "에프와이아이", mr: "미스터", mrs: "미시즈", ms: "미즈", dr: "닥터"};
const bad = new Set();
const VO = {AA: ["ㅏ"], AE: ["ㅐ"], AH: ["ㅓ"], AO: ["ㅗ"], EH: ["ㅔ"], ER: ["ㅓ"], IH: ["ㅣ"], IY: ["ㅣ"], UH: ["ㅜ"], UW: ["ㅜ"],
  AY: ["ㅏ", "ㅣ"], AW: ["ㅏ", "ㅜ"], EY: ["ㅔ", "ㅣ"], OW: ["ㅗ"], OY: ["ㅗ", "ㅣ"], UX: ["ㅡ"], UX2: ["ㅓ"]};
const YV = {"ㅏ": "ㅑ", "ㅓ": "ㅕ", "ㅗ": "ㅛ", "ㅜ": "ㅠ", "ㅔ": "ㅖ", "ㅐ": "ㅒ", "ㅣ": "ㅣ"};
const WV = {"ㅏ": "ㅘ", "ㅓ": "ㅝ", "ㅗ": "ㅝ", "ㅜ": "ㅜ", "ㅔ": "ㅞ", "ㅐ": "ㅙ", "ㅣ": "ㅟ"};
const ON = {B: "ㅂ", CH: "ㅊ", D: "ㄷ", DH: "ㄷ", F: "ㅍ", G: "ㄱ", HH: "ㅎ", JH: "ㅈ", K: "ㅋ", L: "ㄹ", M: "ㅁ", N: "ㄴ", NG: "ㅇ", P: "ㅍ", R: "ㄹ", S: "ㅆ", SH: "ㅅ", T: "ㅌ", TH: "ㅆ", V: "ㅂ", Z: "ㅈ", ZH: "ㅈ", Y: "ㅇ", W: "ㅇ", FL: "ㄹ"};
const ALONE = {SH: "시", CH: "치", JH: "지", ZH: "지", Y: "이", W: "우", TH: "스"};
const BARE = {S: "ㅅ", FL: "ㅌ"};   /* s or flap t with no vowel after it */
/* RYU 2026-12-05: the reading Koreans commonly use for the real (American) sound.
   After a plain vowel t k g p b close the syllable (eat 잍, sick 씩, big 빅, sleep 슬립; t before another consonant ㅅ: football 풋볼);
   after a two-part vowel (ai au ei oi ou) they get 으 (night 나이트, make 메이크, hope 호프); d always 드 (need 니드, food 푸드; good 굳 in EXC);
   s before a vowel ㅆ (sick 씩, see 씨), but s + p t k stays plain (start 스타트, stop 스탑);
   weak 어 before a final n or l = 으 (taken 테이큰, open 오픈, travel 트래블); er before a vowel = 어 + ㄹ (hurry 허리);
   or at the end = 오어 (more 모어, door 도어); t between a vowel (or r) and an unstressed vowel = American flap ㄹ (water 워러, better 베러);
   t d not after r (word 워드, heart 하트; sharp 샵 park 팍 keep p k). */
const DIPH = new Set(["AY", "AW", "EY", "OY", "OW"]);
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
  /* er + vowel → 어 + r (hurry 허리); weak 어 before a final n or l → 으 (taken 테이큰, travel 트래블); or at the end → 오어 (more 모어) */
  for (let i = ph.length - 2; i >= 0; i--) if (ph[i] === "ER" && isV(ph[i + 1])) ph.splice(i, 1, "AH", "R");
  /* only at the end of a word (+ plural s): taken 테이큰, apple 애플, opens 오픈즈 — not accident, conductor, national */
  for (let i = 1; i < ph.length - 1; i++){
    const end = i + 2 === ph.length || (i + 3 === ph.length && ph[i + 2] === "Z");
    if (ph0[i] !== "AH0" || !end) continue;
    if (ph[i + 1] === "N" && ["K", "G", "T", "D", "P", "B", "V", "F", "S", "Z", "TH", "DH"].includes(ph[i - 1])) ph[i] = "UX";
    if (ph[i + 1] === "L" && ["P", "B", "T", "D", "K", "G", "V"].includes(ph[i - 1])) ph[i] = "UX";
  }
  for (let i = 1; i < ph.length; i++) if (ph[i] === "R" && ph[i - 1] === "AO" && (i + 1 === ph.length || (i + 2 === ph.length && ["Z", "S", "D"].includes(ph[i + 1])))) ph[i] = "UX2";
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
      const l = ON[c];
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
      const two = DIPH.has((p.v || "").replace("2", ""));
      if (!two && n1 !== "L" && n1 !== "R"){
        if (c === "P" || c === "B"){ p.t = "ㅂ"; i++; continue; }
        if (c === "K" || c === "G"){ p.t = "ㄱ"; i++; continue; }
      }
      if (!afterR && n1 !== "L" && n1 !== "R"){
        if (c === "T" && n1){ p.t = "ㅅ"; i++; continue; }   /* t before another consonant: football 풋볼, outside 아웃싸이드 */
        if (c === "T" && !two){ p.t = "ㅌ"; i++; continue; }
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
  if (b !== w && (CMU[b] || EXC[b])){ const r = EXC[b] || cmu(b); return r + (/[ㅅㅈ스즈시치지]$/.test(r) ? "이즈" : /[트크프츠]$/.test(r) || /[\uAC00-\uD7A3]$/.test(r) && [1, 17, 19, 25, 26].includes((r.charCodeAt(r.length - 1) - 0xAC00) % 28) ? "스" : "즈"); }
  bad.add(w0); return w0;
}
/* how are you → 하 와 유: a word ending in the ow sound (AW) runs into a next word that starts with a vowel */
const endsAW = w => { const k = w.toLowerCase().replace(/[’]/g, "'"); return EXC[k] === undefined && CMU[k] && /AW\d$/.test(CMU[k]); };
function link(a, b){
  const c = b.charCodeAt(0) - 0xAC00; if (c < 0 || c > 11171 || !a.endsWith("우") || a.length < 2) return null;
  const li = Math.floor(c / 588), mi = Math.floor(c % 588 / 28), ti = c % 28;
  if (L[li] !== "ㅇ" || !WV[M[mi]] || M[mi] === "ㅜ" || M[mi] === "ㅗ") return null;
  return [a.slice(0, -1), blk("ㅇ", WV[M[mi]], ti ? T[ti] : "") + b.slice(1)];
}
const RE = /[A-Za-z][A-Za-z'’]*(?:[-/.][A-Za-z]+)*/g;
const one = m => EXC[m.toLowerCase()] !== undefined ? EXC[m.toLowerCase()] : m.split(/[-/]/).map(word).join(" ");
const rd = t => {
  const s = String(t), parts = []; let k = 0;
  for (const x of s.matchAll(RE)){ parts.push(s.slice(k, x.index)); parts.push({en: x[0], r: one(x[0])}); k = x.index + x[0].length; }
  parts.push(s.slice(k));
  /* thank you 땡큐, could you 쿠쥬, meet you 미츄: a word ending in d t k runs into you / your */
  for (let i = 1; i + 2 < parts.length; i += 2){
    if (parts[i + 1] !== " " || !/^you(r|'re|'ll|'ve)?$/i.test(parts[i + 2].en.replace(/’/g, "'")) || !parts[i + 2].r.startsWith("유")) continue;
    const a = parts[i].r, z = a.slice(-1), n = z.charCodeAt(0) - 0xAC00; let base = null, y = null;
    if (z === "드" || z === "트" || z === "크"){ base = a.slice(0, -1); y = {"드": "쥬", "트": "츄", "크": "큐"}[z]; }
    else if (n >= 0 && n < 11172 && [7, 25, 19, 1].includes(n % 28)){ base = a.slice(0, -1) + String.fromCharCode(0xAC00 + n - n % 28); y = {7: "쥬", 25: "츄", 19: "츄", 1: "큐"}[n % 28]; }
    if (base === null || !base) continue;
    parts[i].r = base; parts[i + 1] = ""; parts[i + 2].r = y + parts[i + 2].r.slice(1);
  }
  for (let i = 1; i + 2 < parts.length; i += 2){
    if (parts[i + 1] !== " " || !endsAW(parts[i].en)) continue;
    const z = link(parts[i].r, parts[i + 2].r); if (z){ parts[i].r = z[0]; parts[i + 2].r = z[1]; }
  }
  return parts.map(x => typeof x === "string" ? x : x.r).join("").replace(/[“”"]/g, "").replace(/\s+/g, " ").trim();
};
module.exports = {rd, bad, EXC};
if (require.main === module){ for (const a of process.argv.slice(2)) console.log(a, "→", rd(a)); if (bad.size) console.log("unknown:", [...bad].join(" ")); }
