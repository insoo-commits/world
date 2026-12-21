/* Vietnamese (Hanoi, the voices are northern) → Hangul reading (독음) for the SpeakWorld vi pack.
   One Hangul block group per Vietnamese syllable, spaces kept as written (Xin chào → 씬 짜오). Tones are not in the Hangul:
   the word cards draw them above each syllable (lang/vi/lang.js TN), like Thai.
   Onsets (close to the 국립국어원 Vietnamese rules, with Hanoi sounds):
     b ㅂ · c k q ㄲ · ch tr ㅉ · d gi r ㅈ (all [z] in Hanoi) · đ ㄷ · g gh ㄱ · h ㅎ · kh ㅋ · l ㄹ · m ㅁ · n ㄴ · nh ㄴ+y (nhà 냐) ·
     ng ngh 응 (ngon 응온) · p ㅃ · ph ㅍ · s ㅅ · t ㄸ · th ㅌ · v ㅂ · x ㅆ.
   Vowels: a ă 아 · â ơ 어 · e 애 · ê 에 · i y 이 · o ô 오 · u 우 · ư 으; ia 이어 · iê 이에 · ua 우어 · uô 우오 · ưa ươ 으어;
     oa 오아 · oe 오애 (hoa 호아, điện thoại 디엔 토아이, khỏe 코애: Korean books and place names, RYU 2026-12-18) · uy 위 · uê 웨 · uâ 워 (qu: qua 꽈, quê 꿰, quý 뀌).
   Codas: c ch ㄱ · m ㅁ · n ㄴ · ng ㅇ · nh ㄴ · p ㅂ · t ㅅ; anh ach = 아인 아익 (bánh 바인, sách 사익), ênh êch = 엔 엑, inh ich = 인 익 (Hồ Chí Minh 호찌민); uy uê uơ = 우이 우에 우어 (Huy 후이, Huế 후에) —
     the 국립국어원 외래어 표기법 Vietnamese rules (2005), RYU 2026-12-22.
   EXC: words the rules miss (loanwords, names). */
const ON = {b:"ㅂ",c:"ㄲ",k:"ㄲ",q:"ㄲ",ch:"ㅉ",tr:"ㅉ",d:"ㅈ",gi:"ㅈ",r:"ㅈ","đ":"ㄷ",g:"ㄱ",gh:"ㄱ",h:"ㅎ",kh:"ㅋ",l:"ㄹ",m:"ㅁ",n:"ㄴ",nh:"ㄴ",
  ng:"ㅇ",ngh:"ㅇ",p:"ㅃ",ph:"ㅍ",s:"ㅆ",t:"ㄸ",th:"ㅌ",v:"ㅂ",x:"ㅆ",f:"ㅍ",j:"ㅈ",w:"ㅇ",z:"ㅈ","":"ㅇ"};
const ONS = ["ngh","ng","nh","ch","gh","gi","kh","ph","th","tr","b","c","d","đ","g","h","k","l","m","n","p","q","r","s","t","v","x","f","j","w","z"];
const CODA = ["ng","nh","ch","c","m","n","p","t"];
/* nucleus → vowels (one Hangul block each); "w" first = a glide joined with the onset */
const NU = {a:["ㅏ"],"ă":["ㅏ"],"â":["ㅓ"],e:["ㅐ"],"ê":["ㅔ"],i:["ㅣ"],y:["ㅣ"],o:["ㅗ"],"ô":["ㅗ"],"ơ":["ㅓ"],u:["ㅜ"],"ư":["ㅡ"],
  ai:["ㅏ","ㅣ"],ay:["ㅏ","ㅣ"],"ây":["ㅓ","ㅣ"],ao:["ㅏ","ㅗ"],au:["ㅏ","ㅜ"],"âu":["ㅓ","ㅜ"],eo:["ㅐ","ㅗ"],"êu":["ㅔ","ㅜ"],
  ia:["ㅣ","ㅓ"],ya:["ㅣ","ㅓ"],iu:["ㅣ","ㅜ"],"iê":["ㅣ","ㅔ"],"yê":["ㅣ","ㅔ"],"iêu":["ㅣ","ㅔ","ㅜ"],"yêu":["ㅣ","ㅔ","ㅜ"],
  oi:["ㅗ","ㅣ"],"ôi":["ㅗ","ㅣ"],"ơi":["ㅓ","ㅣ"],ua:["ㅜ","ㅓ"],"uô":["ㅜ","ㅗ"],"uôi":["ㅜ","ㅗ","ㅣ"],ui:["ㅜ","ㅣ"],
  "ưa":["ㅡ","ㅓ"],"ươ":["ㅡ","ㅓ"],"ươi":["ㅡ","ㅓ","ㅣ"],"ưu":["ㅡ","ㅜ"],"ưi":["ㅡ","ㅣ"],oo:["ㅗ"],"ôô":["ㅗ"],
  oa:["ㅗ","ㅏ"],"oă":["ㅗ","ㅏ"],oe:["ㅗ","ㅐ"],uy:["ㅜ","ㅣ"],"uê":["ㅜ","ㅔ"],"uâ":["ㅜ","ㅓ"],"uơ":["ㅜ","ㅓ"],oai:["ㅗ","ㅏ","ㅣ"],oay:["ㅗ","ㅏ","ㅣ"],
  "uây":["ㅜ","ㅓ","ㅣ"],uya:["ㅜ","ㅣ","ㅓ"],"uyê":["ㅜ","ㅖ"],uyu:["ㅜ","ㅣ","ㅜ"],oao:["ㅗ","ㅏ","ㅗ"],oeo:["ㅗ","ㅐ","ㅗ"]};
const WJ = {"ㅏ":"ㅘ","ㅐ":"ㅙ","ㅓ":"ㅝ","ㅔ":"ㅞ","ㅣ":"ㅟ"};
const YJ = {"ㅏ":"ㅑ","ㅐ":"ㅒ","ㅓ":"ㅕ","ㅔ":"ㅖ","ㅗ":"ㅛ","ㅜ":"ㅠ","ㅣ":"ㅣ"};
const CJ = {c:"ㄱ",ch:"ㄱ",m:"ㅁ",n:"ㄴ",ng:"ㅇ",nh:"ㄴ",p:"ㅂ",t:"ㅌ","":""};
const {tcoda} = require("../core/rdfix.js");   /* final t = ㅅ (textbook readings, RYU 2026-12-17) */
const L = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", M = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ", T = " ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ";
const blk = (l, m, t) => String.fromCharCode(0xAC00 + (L.indexOf(l) * 21 + M.indexOf(m)) * 28 + (t ? T.indexOf(t) : 0));
/* words the rules miss: Hangul as said */
const EXC = {insu:"인수","huế":"후에","quê":"꾸에",quen:"꾸엔","nhé":"녜",seoul:"서울",jeonju:"전주",grab:"그랩",taxi:"딱씨",ok:"오께",wifi:"와이파이","wi-fi":"와이파이",atm:"아떼엠",
  visa:"비자",email:"이메일",internet:"인떠넷",facebook:"페이스북",zalo:"잘로",sim:"씸",pin:"삔",video:"비데오",radio:"자디오",tivi:"띠비",
  karaoke:"까자오께",pizza:"삐자",coca:"꼬까",cola:"꼴라",bus:"부잇",kpop:"께이빱","k-pop":"께이빱",covid:"꼬빗",vitamin:"비따민",
  "sô-cô-la":"소꼴라",socola:"소꼬라",alo:"알로","alô":"알로",qr:"큐알",k:"까",mét:"멧",km:"끼로멧",kg:"끼로감",cm:"쎈띠멧",mm:"밀리멧",
  "ô-tô":"오또","pa-nô":"빠노",camera:"까메라",kimchi:"김치",bibimbap:"비빔밥",busan:"부산",gyeongbokgung:"경복궁",
  "đồng":"동",usd:"유에스디",won:"원",app:"앱",cafe:"까페","cà phê":"까 페"};
/* tone marks: grave huyền, acute sắc, hook hỏi, tilde ngã, dot nặng */
const TONE = {"̀":2,"́":3,"̉":4,"̃":5,"̣":6};
function split(s){ /* one syllable → {base (no tone), tone 1-6} */
  const d = s.normalize("NFD"); let t = 1, b = "";
  for (const ch of d){ if (TONE[ch]) t = TONE[ch]; else b += ch; }
  return {base: b.normalize("NFC"), tone: t};
}
function syl(w){
  const {base} = split(w.toLowerCase());
  if (EXC[base]) return EXC[base];
  let on = "", rest = base;
  for (const o of ONS) if (rest.startsWith(o) && rest.length > o.length - (o === "gi" ? 1 : 0)){ on = o; rest = rest.slice(o.length); break; }
  if (on === "gi" && !/^[aăâeêioôơuưy]/.test(rest)) rest = "i" + rest;              /* gì gìn = g + i */
  let glide = false;
  if (on === "q"){ if (rest.startsWith("u")){ rest = rest.slice(1); glide = true; } }
  let cd = "";
  for (const c of CODA) if (rest.endsWith(c) && rest.length > c.length){ cd = c; rest = rest.slice(0, -c.length); break; }
  let vs = NU[rest];
  if (!vs) return null;
  vs = vs.slice();
  if (vs[0] === "w"){ vs.shift(); glide = true; }
  if (glide && on === "q" && ["ㅗ","ㅜ","ㅣ","ㅔ"].includes(vs[0])){ vs.unshift("ㅜ"); glide = false; }   /* quốc 꾸옥, quý 꾸이, quê 꾸에 */
  if (on === "q" && rest === "â"){ vs = ["ㅓ"]; glide = true; }                                   /* quân 꿘 */
  /* ach anh → 아익 아인 */
  if ((cd === "ch" || cd === "nh") && vs.length === 1 && vs[0] === "ㅏ") vs.push("ㅣ");
  const out = []; let first = ON[on];
  if (on === "ng" || on === "ngh"){ out.push("응"); first = "ㅇ"; }
  vs.forEach((v, k) => {
    let l = k === 0 ? first : "ㅇ", m = v;
    if (k === 0 && glide) m = WJ[v] || v;
    if (k === 0 && on === "nh"){ if (YJ[v]) m = YJ[v]; else { out.push(blk("ㄴ", "ㅣ")); l = "ㅇ"; } }
    if (k === 0 && m === "ㅖ" && l === "ㅇ" && on === "") m = "ㅖ";
    out.push([l, m]);
  });
  const last = out[out.length - 1];
  out[out.length - 1] = blk(last[0], last[1], CJ[cd]);
  return out.map(x => typeof x === "string" ? x : blk(x[0], x[1])).join("");
}
const W = /[A-Za-zÀ-ỹĐđ]+(?:-[A-Za-zÀ-ỹĐđ]+)*/g;
const bad = new Set();
function rd(text){
  let s = String(text);
  for (const k of Object.keys(EXC).filter(k => k.includes(" "))) s = s.replace(new RegExp("(^|[^\\p{L}])" + k + "(?![\\p{L}])", "giu"), (m, a) => a + EXC[k]);
  s = s.replace(W, m => { const lo = m.toLowerCase(); if (EXC[lo]) return EXC[lo]; const parts = lo.split("-").map(p => { const r = syl(p); if (r === null){ bad.add(m); return p; } return r; }); return parts.join(lo.includes("-") && !EXC[lo] ? "" : ""); });
  return s.replace(/\s*\.\s*$/, "").replace(/\.\.\./g, "…").replace(/\s+/g, " ").trim();
}
/* tone of each syllable, for the tone table (lang/vi/lang.js) */
const toneOf = w => split(w).tone;
module.exports = {rd: t => tcoda(rd(t)), syl, split, toneOf, EXC, bad};
if (require.main === module){ for (const a of process.argv.slice(2)) console.log(a, "→", rd(a)); if (bad.size) console.log("unread:", [...bad].join(" ")); }
