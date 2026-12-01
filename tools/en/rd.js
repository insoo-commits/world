/* English → Hangul reading (독음) for the SpeakWorld en pack (American English). Spaces kept as written.
   English spelling does not tell the sound, so the reading comes from the pronunciation in the CMU Pronouncing Dictionary
   (tools/en/cmu.json: only the words the pack uses; refresh with python3 tools/en/cmu.py after adding sentences), turned into Hangul:
     vowels AA 아 · AE 애 · AH 어 · AO 오 · EH 에 · ER 어 · IH IY 이 · UH UW 우 · AY 아이 · AW 아우 · EY 에이 · OW 오 · OY 오이
     y + vowel ㅑ ㅕ ㅛ ㅠ ㅖ (you 유), w + vowel ㅘ ㅝ ㅞ ㅟ (one 원), sh + vowel 샤 셔 쇼 슈 셰 시
     b ㅂ · ch ㅊ · d dh ㄷ · f p ㅍ · g ㄱ · h ㅎ · j zh z ㅈ · k ㅋ · l r ㄹ · m ㅁ · n ㄴ · s ㅅ · t ㅌ · th ㅆ · v ㅂ
     codas: m n ng l always (ㅁ ㄴ ㅇ ㄹ); p t k b g after a short vowel (ㅂ ㅅ ㄱ ㅂ ㄱ: stop 스탑, hot 핫, back 백); else 으 (스 즈 프 브 드 트 크),
     sh ch j → 시 치 지; ts → 츠, dz → 즈; l between vowels also on the block before (hello 헬로, please 플리즈);
     r after a vowel: 어 after e i u ai au ei (where 웨어, here 히어, tour 투어), nothing after a o er (car 카, for 포).
   EXC: names and words whose usual Korean reading is closer to what learners hear. */
const fs = require("fs"), path = require("path");
const CMU = JSON.parse(fs.readFileSync(path.join(__dirname, "cmu.json"), "utf8"));
const L = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", M = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ", T = " ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ";
const blk = (l, m, t) => String.fromCharCode(0xAC00 + (L.indexOf(l) * 21 + M.indexOf(m)) * 28 + (t ? T.indexOf(t) : 0));
const EXC = {out: "아웃", about: "어바웃", good: "굿", "doesn't": "더즌트", people: "피플", kilometer: "킬로미터", kilometers: "킬로미터즈", visa: "비자", on: "온",
  today: "투데이", tomorrow: "투모로우", together: "투게더", tonight: "투나잇", kitchen: "키친", message: "메시지", messages: "메시지즈", dishes: "디시즈",
  coffees: "커피즈", bags: "백스", but: "벗", what: "왓", "didn't": "디든트", "isn't": "이즌트", "wasn't": "워즌트", "won't": "원트", about_: "", ugali: "우갈리", busan: "부산", clothesline: "클로즈라인", adobo: "아도보", ochieng: "오치엥", thx: "땡스", pls: "플리즈", btw: "바이 더 웨이", tmrw: "투모로", moresby: "모어즈비",
  taglish: "태글리시", hinglish: "힝글리시", pidgin: "피진", taka: "타카", kina: "키나", cedi: "세디", kwacha: "콰차", lakh: "락", crore: "크로어", visayas: "비사야스",
  ballpen: "볼펜", viand: "바이언드", rickshaw: "릭쇼", prepone: "프리폰", aunty: "앤티", nadi: "난디", insu: "인수", ok: "오케이", okay: "오케이", wifi: "와이파이", "wi-fi": "와이파이", sorry: "쏘리", coffee: "커피", hot: "핫", not: "낫", what: "왓", got: "갓",
  hello: "헬로", salamat: "살라맛", between: "비트윈", liquid: "리퀴드", liquids: "리퀴즈", every: "에브리", sweet: "스위트", slowly: "슬로리", clothes: "클로즈", mwangi: "음왕기", could: "쿳", would: "웃", should: "슛", grace: "그레이스", joseph: "조셉", priya: "프리야", amina: "아미나", daniel: "대니얼", jun: "준", minji: "민지", korea: "코리아", korean: "코리안", seoul: "서울",
  manila: "마닐라", cebu: "세부", nairobi: "나이로비", kenya: "케냐", uganda: "우간다", kampala: "캄팔라", philippines: "필리핀스", filipino: "필리피노",
  india: "인디아", fiji: "피지", ghana: "가나", tanzania: "탠저니아", zambia: "잠비아", jeepney: "지프니", tricycle: "트라이시클", matatu: "마타투", boda: "보다",
  peso: "페소", pesos: "페소스", shilling: "실링", shillings: "실링스", rupee: "루피", rupees: "루피스", usd: "유에스디", atm: "에이티엠", gps: "지피에스",
  sim: "심", app: "앱", apps: "앱스", email: "이메일", online: "온라인", wifi_: "", id: "아이디", pm: "피엠", am: "에이엠", "a.m": "에이엠", "p.m": "피엠",
  passport: "패스포트", "o'clock": "어클락", "it's": "잇츠", "that's": "댓츠", "what's": "왓츠", "let's": "렛츠", "there's": "데어즈", "here's": "히어즈",
  cr: "씨아르", comfort: "컴퍼트", ma: "맘", "ma'am": "맴", toilet: "토일렛", hi: "하이", bye: "바이", thanks: "땡스", thank: "땡크", everyone: "에브리원", to: "투", the: "더",
  a: "어", an: "언", of: "어브", and: "앤드", or: "오어", for: "포", your: "유어", you: "유", "you're": "유어", are: "아", our: "아워", hour: "아워", hours: "아워즈",
  water: "워터", bottle: "바틀", little: "리틀", better: "베터", later: "레이터", ticket: "티켓", tickets: "티켓츠", pocket: "포켓", market: "마켓", basket: "배스킷",
  medicine: "메디슨", hospital: "하스피틀", doctor: "닥터", clinic: "클리닉", taxi: "택시", bus: "버스", hotel: "호텔", menu: "메뉴", restaurant: "레스토랑", cafe: "카페",
  check: "체크", "check-in": "체크인", "check-out": "체크아웃", "t-shirt": "티셔츠", "t-shirts": "티셔츠", "e-mail": "이메일", "re-": "리", tv: "티비", ac: "에이씨", "a/c": "에이씨",
  kpop: "케이팝", "k-pop": "케이팝", bts: "비티에스", "kimchi": "김치", bibimbap: "비빔밥", "uber": "우버", grab: "그랩", gcash: "지캐시", "m-pesa": "엠페사", mpesa: "엠페사",
  whatsapp: "왓츠앱", facebook: "페이스북", youtube: "유튜브", google: "구글", instagram: "인스타그램", "covid": "코비드", ors: "오아르에스", ngo: "엔지오", ngos: "엔지오스",
  unicef: "유니세프", sms: "에스엠에스", wi: "와이", "x-ray": "엑스레이", eta: "이티에이", asap: "에이샙", diy: "디아이와이", fyi: "에프와이아이", mr: "미스터", mrs: "미시즈", ms: "미즈", dr: "닥터"};
const bad = new Set();
const SHORT = new Set(["AE", "EH", "IH", "AH", "UH", "AA"]);
const VO = {AA: ["ㅏ"], AE: ["ㅐ"], AH: ["ㅓ"], AO: ["ㅗ"], EH: ["ㅔ"], ER: ["ㅓ"], IH: ["ㅣ"], IY: ["ㅣ"], UH: ["ㅜ"], UW: ["ㅜ"],
  AY: ["ㅏ", "ㅣ"], AW: ["ㅏ", "ㅜ"], EY: ["ㅔ", "ㅣ"], OW: ["ㅗ"], OY: ["ㅗ", "ㅣ"]};
const YV = {"ㅏ": "ㅑ", "ㅓ": "ㅕ", "ㅗ": "ㅛ", "ㅜ": "ㅠ", "ㅔ": "ㅖ", "ㅐ": "ㅒ", "ㅣ": "ㅣ"};
const WV = {"ㅏ": "ㅘ", "ㅓ": "ㅝ", "ㅗ": "ㅝ", "ㅜ": "ㅜ", "ㅔ": "ㅞ", "ㅐ": "ㅙ", "ㅣ": "ㅟ"};
const ON = {B: "ㅂ", CH: "ㅊ", D: "ㄷ", DH: "ㄷ", F: "ㅍ", G: "ㄱ", HH: "ㅎ", JH: "ㅈ", K: "ㅋ", L: "ㄹ", M: "ㅁ", N: "ㄴ", NG: "ㅇ", P: "ㅍ", R: "ㄹ", S: "ㅅ", SH: "ㅅ", T: "ㅌ", TH: "ㅆ", V: "ㅂ", Z: "ㅈ", ZH: "ㅈ", Y: "ㅇ", W: "ㅇ"};
const ALONE = {SH: "시", CH: "치", JH: "지", ZH: "지", Y: "이", W: "우", TH: "스"};
const isV = p => !!(p && VO[p]);
function syl(ph){
  const out = [];   /* {l, m, t, v: phoneme of the vowel} */
  const last = () => out[out.length - 1];
  for (let i = 0; i < ph.length; ){
    const c = ph[i], n1 = ph[i + 1], n2 = ph[i + 2];
    if (isV(c)){
      const vs = VO[c]; out.push({l: "ㅇ", m: vs[0], t: "", v: c}); for (const x of vs.slice(1)) out.push({l: "ㅇ", m: x, t: "", v: c + "2"});
      i++; continue;
    }
    /* r after a vowel */
    if (c === "R" && out.length && !isV(n1) && !(n1 === "Y" || n1 === "W")){
      const p = last(); if (!p.t && !["AA", "AO", "ER", "AH", "OW"].includes((p.v || "").replace("2", ""))) out.push({l: "ㅇ", m: "ㅓ", t: ""}); i++; continue;
    }
    /* consonant (+ glide) + vowel */
    let g = null, j = i + 1;
    if ((n1 === "Y" || (n1 === "W" && (c === "K" || c === "G" || c === "HH"))) && isV(n2) && c !== "Y" && c !== "W"){ g = n1; j = i + 2; }
    if (isV(ph[j])){
      const vs = VO[ph[j]]; let m = vs[0];
      const glide = g || (c === "Y" ? "Y" : c === "W" ? "W" : (c === "SH" ? "Y" : null));
      if (glide === "Y") m = YV[m] || m; else if (glide === "W") m = WV[m] || m;
      if (c === "L"){ const p = last(); if (p && !p.t && p.l !== undefined) p.t = "ㄹ"; }
      out.push({l: ON[c], m, t: "", v: ph[j]}); for (const x of vs.slice(1)) out.push({l: "ㅇ", m: x, t: "", v: ph[j] + "2"});
      i = j + 1; continue;
    }
    /* a consonant with no vowel after it */
    const p = last();
    if (c === "T" && n1 === "S"){ out.push({raw: "츠"}); i += 2; continue; }
    if (c === "D" && n1 === "Z"){ out.push({raw: "즈"}); i += 2; continue; }
    if (p && p.l !== undefined && !p.t){
      if (c === "M"){ p.t = "ㅁ"; i++; continue; }
      if (c === "N"){ p.t = "ㄴ"; i++; continue; }
      if (c === "NG"){ p.t = "ㅇ"; i++; continue; }
      if (c === "L"){ p.t = "ㄹ"; i++; continue; }
      const short = SHORT.has(p.v || "");
      if (short && n1 !== "L" && n1 !== "R"){
        if (c === "P" || c === "B"){ p.t = "ㅂ"; i++; continue; }
        if (c === "K" || c === "G"){ p.t = "ㄱ"; i++; continue; }
        if (c === "T"){ p.t = "ㅅ"; i++; continue; }
      }
    }
    if (ALONE[c]){ out.push({raw: ALONE[c]}); i++; continue; }
    out.push({l: ON[c] || "ㅇ", m: "ㅡ", t: ""}); i++;
  }
  return out.map(x => x.raw !== undefined ? x.raw : blk(x.l, x.m, x.t)).join("");
}
function word(w0){
  const w = w0.toLowerCase().replace(/[’]/g, "'").replace(/^'+|'+$/g, "");
  if (!w) return "";
  if (EXC[w] !== undefined) return EXC[w];
  if (/^\d/.test(w)) return w0;
  if (CMU[w]) return syl(CMU[w].split(" ").map(x => x.replace(/\d/g, "")));
  /* plural/possessive of a known word */
  const b = w.replace(/'s$/, "").replace(/s$/, "");
  if (b !== w && (CMU[b] || EXC[b])){ const r = EXC[b] || syl(CMU[b].split(" ").map(x => x.replace(/\d/g, ""))); return r + (/[ㅅㅈ스즈시치지]$/.test(r) ? "이즈" : "스"); }
  bad.add(w0); return w0;
}
const rd = t => String(t).replace(/[A-Za-z][A-Za-z'’]*(?:[-/.][A-Za-z]+)*/g, m => {
    if (EXC[m.toLowerCase()] !== undefined) return EXC[m.toLowerCase()];
    return m.split(/[-/]/).map(word).join(" ");
  }).replace(/[“”"]/g, "").replace(/\s+/g, " ").trim();
module.exports = {rd, bad, EXC};
if (require.main === module){ for (const a of process.argv.slice(2)) console.log(a, "→", rd(a)); if (bad.size) console.log("unknown:", [...bad].join(" ")); }
