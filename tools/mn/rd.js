/* Mongolian (Khalkha, Cyrillic) → Hangul reading (독음) for the SpeakWorld mn pack. Spaces kept as written.
   Mongolian spelling is close to the sound, so the reading comes from rules, written the way Korean phrasebooks hear it:
   Vowels: а 아 · э 에 · и 이 · о 어 · у 오 · ө 우 · ү 우 · ы 이; long vowels (аа ээ оо уу өө үү ий) are written once (хоол 헐, сүү 수).
     ай 애 (сайн 샌, далай 달래) · эй 에이 · ой 어이 · уй 오이 · үй 위 (үгүй 우귀) · я 야 · е 예 (유 next to ө ү: ес 유스) · ё 여 (хоёр 허여르) · ю 요 (유 next to ө ү).
     A short a э о ө у ү at the end of a longer word is hardly said, so it is left out (байна 밴, энэ 엔, гурав 고러브).
   Consonants: б ㅂ · в ㅂ · г ㄱ · д ㄷ · ж з ㅈ · к ㅋ · л ㄹ (between vowels also on the syllable before: Улаан 올란) · м ㅁ · н ㄴ (нг ㅇ: Монгол 몽골) ·
     п ㅍ · р ㄹ · с ㅅ · т ㅌ · ф ㅍ · х ㅎ · ц ч ㅊ · ш ㅅ+y (шар 샤르) · й y. Codas: г ㄱ · н ㄴ · л ㄹ · м ㅁ · б в ㅂ (end of a word: 브);
     the others get 으: р 르 · с 스 · т 트 · д 드 · х 흐 · ж 지 · з 즈 · ц 츠 · ч 치 · ш 시 · к 크 · п 프 · ф 프. ь ъ are not written.
   EXC: names, loanwords and set phrases said differently from the rules. */
const {tcoda} = require("../core/rdfix.js");   /* final t = ㅅ (textbook readings, RYU 2026-12-17) */
const L = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", M = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ", T = " ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ";
const blk = (l, m, t) => String.fromCharCode(0xAC00 + (L.indexOf(l) * 21 + M.indexOf(m)) * 28 + (t ? T.indexOf(t) : 0));
const ON = {б:"ㅂ",в:"ㅂ",г:"ㄱ",д:"ㄷ",ж:"ㅈ",з:"ㅈ",к:"ㅋ",л:"ㄹ",м:"ㅁ",н:"ㄴ",п:"ㅍ",р:"ㄹ",с:"ㅅ",т:"ㅌ",ф:"ㅍ",х:"ㅎ",ц:"ㅊ",ч:"ㅊ",ш:"ㅅ",щ:"ㅅ",й:"ㅇ"};
const CODA = {г:"ㄱ",н:"ㄴ",л:"ㄹ",м:"ㅁ",б:"ㅂ",в:"ㅂ"};
const CODA2 = {р:"르",с:"스",т:"트",д:"드",х:"흐",ж:"지",з:"즈",ц:"츠",ч:"치",ш:"시",щ:"시",к:"크",п:"프",ф:"프",б:"브",в:"브",й:"이"};
/* vowel nuclei, longest first: [spelling, Korean vowel, glide y?, long?] */
const NUC = [["аа","ㅏ",0,1],["ээ","ㅔ",0,1],["оо","ㅓ",0,1],["уу","ㅗ",0,1],["өө","ㅜ",0,1],["үү","ㅜ",0,1],["ий","ㅣ",0,1],["ы","ㅣ",0,1],
  ["яа","ㅑ",1,1],["еэ","ㅖ",1,1],["ёо","ㅕ",1,1],["юу","ㅛ",1,1],["юү","ㅠ",1,1],
  ["ай","ㅐ",0,1],["эй","ㅔ+이",0,1],["ой","ㅓ+이",0,1],["уй","ㅗ+이",0,1],["үй","ㅟ",0,1],
  ["а","ㅏ",0,0],["э","ㅔ",0,0],["и","ㅣ",0,0],["о","ㅓ",0,0],["у","ㅗ",0,0],["ө","ㅜ",0,0],["ү","ㅜ",0,0],
  ["я","ㅑ",1,0],["е","ㅖ",1,0],["ё","ㅕ",1,0],["ю","ㅛ",1,0]];
const Y = {"ㅏ":"ㅑ","ㅐ":"ㅒ","ㅓ":"ㅕ","ㅔ":"ㅖ","ㅗ":"ㅛ","ㅜ":"ㅠ","ㅣ":"ㅣ","ㅟ":"ㅟ","ㅑ":"ㅑ","ㅕ":"ㅕ","ㅖ":"ㅖ","ㅛ":"ㅛ","ㅠ":"ㅠ","ㅒ":"ㅒ"};
const EXC = {
  "сайн байна уу":"샌 배노","сайн байцгаана уу":"샌 배츠가노","байна уу":"배노","сайн уу":"샌 오","баярлалаа":"바야르랄라",
  монгол:"몽골","монгол улс":"몽골 올스",улаанбаатар:"울란바토르",
  солонгос:"설렁거스",солонгосоос:"설렁거서스",солонгосын:"설렁거싱",сөүл:"서울",
  дархан:"다르항",эрдэнэт:"에르데네트",хөвсгөл:"흡스굴",говь:"고비",хархорин:"하르호린",тэрэлж:"테렐지",чингис:"칭기스","чингис хаан":"칭기스 칸",
  инсү:"인수",сараа:"사라",болд:"볼드",номин:"노민",бат:"바트",туяа:"토야",ганаа:"가나",оюун:"어용",
  атм:"에이티엠",ххк:"하하카",уб:"우베",эмт:"엠테",вайфайн:"와이파인",кило:"킬로",фото:"포토",размер:"라즈메르",размераар:"라즈메라르",километр:"킬로메트르",мессеж:"메세지",лхагва:"락바",компани:"컴파니",
  кофе:"커페",такси:"탁시",автобус:"압토보스",интернэт:"인테르네트",вайфай:"와이파이",банк:"방크",телефон:"텔레펀",компьютер:"컴퓨테르",
  дэлгүүр:"델구르",супермаркет:"수페르마르케트",ресторан:"레스터랑",зочид:"저치드",кино:"키노",театр:"테아트르",музей:"무제이",
  доллар:"덜라르",вон:"원",төгрөг:"투그륵",төгрөгөөр:"투그르구르",км:"킬로메트르",кг:"킬로",
  би:"비",чи:"치",та:"타",тэр:"테르",энэ:"엔",
  ес:"유스",есөн:"유슨",явъя:"야비",цай:"차이","уу":"오","үү":"우","юу":"요","вэ":"웨","бэ":"베","бол":"벌"
};
const bad = new Set();
function front(w){ return /[өү]/.test(w) || (/[эие]/.test(w) && !/[аоуяёю]/.test(w)); }
function syl(w){
  /* w: lower-case Cyrillic without ь ъ. Units: consonants and vowel nuclei. */
  const u = [];
  for (let i = 0; i < w.length;){
    let n = null;
    for (const x of NUC) if (w.startsWith(x[0], i)){
      /* й before a vowel is a consonant (y onset), not part of ай/ой… */
      if (x[0].length === 2 && x[0][1] === "й" && i + 2 < w.length && NUC.some(z => z[0] === w[i + 2])) continue;
      n = x; break; }
    if (n){ u.push({v: n, s: n[0]}); i += n[0].length; continue; }
    const c = w[i];
    if (ON[c] === undefined){ bad.add(w); i++; continue; }
    u.push({c}); i++;
  }
  const fr = front(w);
  /* the last short vowel of a longer word is not said (байна 밴): not after й or a vowel, not и */
  const nv = u.filter(x => x.v).length;
  if (nv >= 2){ const k = u.length - 1, x = u[k];
    if (x.v && !x.v[3] && !x.v[2] && x.s !== "и" && k > 0 && u[k - 1].c && u[k - 1].c !== "й" && !(k > 1 && u[k - 2].c)) u.pop(); }
  const out = [];
  const push = (l, m) => { const [a, z] = m.split("+"); out.push({l, m: a, t: ""}); if (z) out.push({l: "ㅇ", m: "ㅣ", t: ""}); };
  const vowelOf = x => { let m = x.v[1]; if (x.s === "ю" && fr) m = "ㅠ"; if (x.s === "е" && /[өү]/.test(w)) m = "ㅠ"; return m; };
  for (let i = 0; i < u.length;){
    if (u[i].v){ /* vowel without an onset */
      push("ㅇ", vowelOf(u[i])); i++; continue; }
    /* consonants up to the next vowel */
    let j = i; while (j < u.length && u[j].c) j++;
    const cs = u.slice(i, j).map(x => x.c);
    const prev = out[out.length - 1];
    if (j >= u.length){ /* word end: codas */
      cs.forEach((c, k) => { if (k === 0 && prev && prev.t === "" && !prev.raw && CODA[c] && !(c === "б" || c === "в")) prev.t = CODA[c];
        else if (k === 0 && prev && prev.t === "" && !prev.raw && c === "в" && cs.length > 1) prev.t = "ㅂ";
        else out.push({raw: CODA2[c] || blk(ON[c] || "ㅇ", "ㅡ")}); });
      break;
    }
    /* the last consonant is the onset of the vowel; the ones before close the previous syllable */
    const onset = cs[cs.length - 1], codas = cs.slice(0, -1);
    codas.forEach((c, k) => {
      const nx = k + 1 < codas.length ? codas[k + 1] : onset;
      if (k === 0 && prev && prev.t === "" && !prev.raw){
        if (c === "н" && (nx === "г" || nx === "х" || nx === "к")) { prev.t = "ㅇ"; return; }
        if (CODA[c] && !((c === "г" || c === "б" || c === "в") && (nx === "л" || nx === "р"))){ prev.t = CODA[c]; return; }
      }
      if (c === "й"){ out.push({raw: "이"}); return; }
      out.push({raw: c === "г" ? "그" : CODA2[c] || blk(ON[c], "ㅡ")});
    });
    const p2 = out[out.length - 1];
    /* л between vowels: ㄹ on the syllable before too (Улаан 올란) */
    if (onset === "л" && !codas.length && p2 && !p2.raw && p2.t === "") p2.t = "ㄹ";
    else if (onset === "л" && p2 && p2.raw && /[가-힣]$/.test(p2.raw) && (p2.raw.charCodeAt(p2.raw.length - 1) - 0xAC00) % 28 === 0) p2.raw = p2.raw.slice(0, -1) + String.fromCharCode(p2.raw.charCodeAt(p2.raw.length - 1) + 8);
    const v = u[j];
    let m = vowelOf(v);
    if (onset === "ш" || onset === "щ") m = Y[m.split("+")[0]] + (m.includes("+") ? "+" + m.split("+")[1] : "");
    if (onset === "й") m = Y[m.split("+")[0]] + (m.includes("+") ? "+" + m.split("+")[1] : "");
    push(onset === "й" ? "ㅇ" : ON[onset], m);
    i = j + 1;
  }
  return out.map(x => x.raw !== undefined ? x.raw : blk(x.l, x.m, x.t)).join("");
}

/* the start of a word said the usual Korean way (Монголоос 몽골러스, Улаанбаатарт 울란바토르트) */
const LEAD = [["монгол", "멍걸", "몽골"], ["улаанбаатар", "올란바타", "울란바토"], ["хөвсгөл", "훕스굴", "흡스굴"], ["интернэт", "인테르네", "인테르네"]];
function word(w0){
  /* -ъя -ье -ъё (явъя, идье: let's …) end in a short 이 */
  const w = w0.toLowerCase().replace(/[ьъ][яеё]$/, "и").replace(/[ьъ]/g, "");
  if (EXC[w0.toLowerCase()] !== undefined) return EXC[w0.toLowerCase()];
  if (EXC[w] !== undefined) return EXC[w];
  if (/^\d/.test(w)) return w0;
  if (!/^[а-яёөү]+$/.test(w)){ bad.add(w0); return w0; }
  let r = syl(w);
  for (const [p, a, b] of LEAD) if (w.startsWith(p) && r.startsWith(a)) r = b + r.slice(a.length);
  return r;
}
/* a set phrase first (сайн байна уу), then word by word; a hyphen joins (хар-цагаан 하르차강) */
const PH = Object.keys(EXC).filter(k => k.includes(" ")).sort((a, b) => b.length - a.length);
function rd(t){
  let s = String(t);
  const parts = [];
  for (const p of PH){ const re = new RegExp("(^|[^а-яёөүА-ЯЁӨҮ])(" + p + ")(?![а-яёөүА-ЯЁӨҮ])", "gi"); s = s.replace(re, (m, a) => a + "\u0001" + (parts.push(EXC[p]) - 1) + "\u0002"); }
  s = s.replace(/[А-Яа-яЁёӨөҮү]+/g, m => word(m)).replace(/\u0001(\d+)\u0002/g, (m, k) => parts[+k]);
  return s.replace(/(\S)-(\S)/g, "$1$2").replace(/[“”"«»]/g, "").replace(/\s+/g, " ").trim();
}
module.exports = {rd: t => tcoda(rd(t)), bad, EXC};
if (require.main === module) for (const a of process.argv.slice(2)) console.log(a, "→", rd(a));
