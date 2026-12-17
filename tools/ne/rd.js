/* Nepali (Devanagari) → Hangul reading (독음) for the SpeakWorld ne pack.
   Rules (one rule for every word; EXC only for words whose sound the rules miss):
   unaspirated क च ट त प → ㄲ ㅉ ㄸ ㄸ ㅃ, aspirated ख छ ठ थ फ → ㅋ ㅊ ㅌ ㅌ ㅍ, voiced and breathy ग घ ज झ ड ढ द ध ब भ → ㄱ ㄱ ㅈ ㅈ ㄷ ㄷ ㄷ ㄷ ㅂ ㅂ;
   श ष स = s; व = b, w only after another consonant (स्वागत 스와갓); inherent vowel अ = 아 like आ (Nepali [ʌ], but Korean books and sites write 나마스떼, RYU 2026-12-18), आ = 아;
   word-final inherent vowel dropped, kept in one-letter words (म 머, छ 처, र 러) and after a cluster (गर्छ 거르처, हुन्छ 훈처);
   C+य = y-vowel (धन्यवाद 던녀바드); ं = ㅁ before p b m, ㅇ before k g, ㄴ before other stops and न, else (word end, before य र ल व स ह) only a nasal vowel, not written; ँ (nasal vowel) not written;
   codas: k→ㄱ, t ṭ→ㅅ, p→ㅂ, n→ㄴ, m→ㅁ, ng→ㅇ, l→ㄹ (ल between vowels = ㄹㄹ: मलाई 멀라이), r → 르; other final consonants get ㅡ, or 이 after च छ ज झ. */
const C = {"क":"k","ख":"kh","ग":"g","घ":"gh","ङ":"ng","च":"c","छ":"ch","ज":"j","झ":"jh","ञ":"n","ट":"T","ठ":"Th","ड":"D","ढ":"Dh","ण":"n",
  "त":"t","थ":"th","द":"d","ध":"dh","न":"n","प":"p","फ":"ph","ब":"b","भ":"bh","म":"m","य":"y","र":"r","ल":"l","व":"w","श":"s","ष":"s","स":"s","ह":"h",
  "":"D","":"Dh","":"ph","":"j","":"y"};
const NUK = w => w.normalize("NFC").replace(/ड़|ड़/g, "").replace(/ढ़|ढ़/g, "").replace(/फ़|फ़/g, "").replace(/ज़|ज़/g, "").replace(/य़|य़/g, "").replace(/़/g, "");
const V = {"अ":"A","आ":"a","इ":"i","ई":"i","उ":"u","ऊ":"u","ऋ":"ri","ए":"e","ऐ":"ai","ओ":"o","औ":"au","ऍ":"e","ऑ":"o"};
const S = {"ा":"a","ि":"i","ी":"i","ु":"u","ू":"u","ृ":"ri","े":"e","ै":"ai","ो":"o","ौ":"au","ॅ":"e","ॉ":"o"};
const HAL = "्";
/* words the rules miss: written as phones (A = inherent vowel, now also 아; a = 아; "." between syllables is not needed) */
const EXC = {"काठमाडौं":"kaThmaDau","काठमाडौँ":"kaThmaDau","इन्सु":"insu","सिउल":"siul","जन्जु":"janju","कोरिया":"koriya","कोरियाली":"koriyali",
  "पोखरा":"pokhara","भक्तपुर":"bhaktApur","ललितपुर":"lAlitpur","बस":"bAs","बसपार्क":"bAspark","चिया":"ciya","ठिक":"Thik","ठीक":"Thik","एक":"ek","अनि":"Ani","संग":"sAnggA","सँग":"sAnggA","सङ्ग":"sAnggA","आज":"ajA","सेवा":"sewa","सेवाको":"sewako","तपाईं":"tApai","तपाईँ":"tApai"};
function aksharas(w){
  const out = []; let i = 0; const a = [...NUK(w)];
  while (i < a.length){
    const ch = a[i];
    if (V[ch]){ out.push({c: [], v: V[ch]}); i++; }
    else if (C[ch] !== undefined){
      const cs = [ch]; i++;
      while (a[i] === HAL && C[a[i + 1]] !== undefined){ cs.push(a[i + 1]); i += 2; }
      let v = null, hal = false;
      if (a[i] === HAL){ hal = true; i++; } else if (S[a[i]]){ v = S[a[i]]; i++; }
      out.push({c: cs, v, hal});
    } else if (ch === "ं"){ if (out.length) out[out.length - 1].N = 1; i++; }
    else i++;   /* ँ ः and joiners: not written */
  }
  return out;
}
function phones(w){
  if (EXC[w]) return EXC[w].replace(/(kh|gh|ng|ch|jh|Th|Dh|th|dh|ph|bh|ri|ai|au|[a-zA-Z])/g, "$1 ").trim().split(" ").map(t => "aAieouE".includes(t) && t.length === 1 ? {v: t} : t === "ai" || t === "au" ? [{v: "a"}, {v: t[1]}] : t === "ri" ? [{c: "r"}, {v: "i"}] : {c: t}).flat();
  const A = aksharas(w), n = A.length, out = [];
  A.forEach((x, i) => {
    let cs = x.c.map((c, k) => { let p = C[c]; if (p === "w" && k === 0) p = "b"; return p; });
    if (x.c[0] === "क" && x.c[1] === "ष") cs = ["ch", "y"];          /* क्ष = 츠여 */
    if (x.c[0] === "ज" && x.c[1] === "ञ") cs = ["g", "y"];           /* ज्ञ = 겨 */
    let v = x.v;
    if (!v && !x.hal && x.c.length) v = (i < n - 1 || n === 1 || x.c.length > 1 || x.N) ? "A" : null;
    cs.forEach(c => out.push({c}));
    if (v === "ai" || v === "au"){ out.push({v: "a"}, {v: v[1]}); }
    else if (v === "ri"){ out.push({c: "r"}, {v: "i"}); }
    else if (v) out.push({v});
    if (x.N){ const nx = A[i + 1] && A[i + 1].c[0] ? C[A[i + 1].c[0]] : null;
      if (nx && !/^(y|r|l|w|s|h)$/.test(nx))
      out.push({c: !nx ? "ng" : /^(p|ph|b|bh|m)$/.test(nx) ? "m" : /^(k|kh|g|gh|h)$/.test(nx) ? "ng" : "n", N: 1}); }
  });
  return out;
}
const ON = {k:"ㄲ",kh:"ㅋ",g:"ㄱ",gh:"ㄱ",c:"ㅉ",ch:"ㅊ",j:"ㅈ",jh:"ㅈ",T:"ㄸ",Th:"ㅌ",D:"ㄷ",Dh:"ㄷ",t:"ㄸ",th:"ㅌ",d:"ㄷ",dh:"ㄷ",n:"ㄴ",
  p:"ㅃ",ph:"ㅍ",b:"ㅂ",bh:"ㅂ",m:"ㅁ",r:"ㄹ",l:"ㄹ",s:"ㅅ",h:"ㅎ",ng:"ㅇ",y:"ㅇ",w:"ㅇ","":"ㅇ"};
const CODA = {k:"ㄱ",T:"ㅌ",t:"ㅌ",p:"ㅂ",n:"ㄴ",m:"ㅁ",ng:"ㅇ",l:"ㄹ"};
const VJ = {a:"ㅏ",A:"ㅏ",i:"ㅣ",u:"ㅜ",e:"ㅔ",o:"ㅗ",E:"ㅐ"};
const VY = {a:"ㅑ",A:"ㅑ",i:"ㅣ",u:"ㅠ",e:"ㅖ",o:"ㅛ",E:"ㅒ"};
const VW = {a:"ㅘ",A:"ㅘ",i:"ㅟ",u:"ㅜ",e:"ㅞ",o:"ㅝ",E:"ㅙ"};
const {tcoda} = require("../core/rdfix.js");   /* final t = ㅅ (textbook readings, RYU 2026-12-17) */
const L = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", MV = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ", T = " ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ";
const syl = (o, v, t) => String.fromCharCode(0xAC00 + (L.indexOf(o) * 21 + MV.indexOf(v)) * 28 + (t ? T.indexOf(t) : 0));
const lone = c => syl(c === "c" ? "ㅊ" : ON[c], /^(c|ch|j|jh)$/.test(c) ? "ㅣ" : "ㅡ", "");
function hangul(seq){
  let r = "", i = 0, pend = null; const n = seq.length;
  const flush = cd => { if (pend){ r += syl(pend[0], pend[1], cd || ""); pend = null; } };
  while (i < n){
    if (seq[i].v){ flush(); pend = ["ㅇ", VJ[seq[i].v]]; i++; continue; }
    const run = []; while (i < n && seq[i].c){ run.push(seq[i].c); i++; }
    const vAfter = i < n ? seq[i].v : null;
    let glide = null, onset = null;
    if (vAfter){ onset = run.pop(); if ((onset === "y" || onset === "w") && run.length){ glide = onset; onset = run.pop(); } }
    if (glide === "w"){ run.push(onset); onset = "w"; glide = null; }
    if (!vAfter && run.length && run[run.length - 1] === "y"){ run.pop(); flush(); r += "이"; }
    /* a coda for the open syllable: the first consonant of the run, or the onset doubled (ल between vowels, C+य) */
    if (pend){
      if (run.length && CODA[run[0]] && !(/^(k|t|T|p)$/.test(run[0]) && /^(n|m|r|l)$/.test(run[1] || onset || ""))){ flush(CODA[run.shift()]); }
      else if (!run.length && onset === "l" && vAfter) flush("ㄹ");
      else if (!run.length && glide === "y" && CODA[onset] && onset !== "ng") flush(CODA[onset]);
    }
    flush();
    for (const c of run) r += lone(c);
    if (onset !== null && onset !== undefined){
      const v = seq[i].v; i++;
      if (onset === "y") pend = ["ㅇ", VY[v]];
      else if (onset === "w") pend = ["ㅇ", VW[v]];
      else pend = [ON[onset], glide === "y" ? VY[v] : glide === "w" ? VW[v] : VJ[v]];
    }
  }
  flush();
  return r;
}
const word = w => hangul(phones(w));
function rd(text){
  return String(text).replace(/[।॥]/g, ".").replace(/[ऀ-ॿ‌‍]+/g, m => /^[०-९]+$/.test(m) ? m.replace(/[०-९]/g, d => d.charCodeAt(0) - 0x966) : word(m))
    .replace(/\s*\.\s*$/, "").replace(/\s+/g, " ").trim();
}
module.exports = {rd: t => tcoda(rd(t)).replace(/쓰/g, "스"),   /* s with no vowel after it: 스 (bus 버스) */ word, phones, EXC};
if (require.main === module){ for (const a of process.argv.slice(2)) console.log(a, "→", rd(a)); }
