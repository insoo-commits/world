/* Bengali (Bangladesh) → Hangul reading (독음) for SpeakWorld bn pack.
   Rules: unaspirated k t ṭ p c → ㄲ ㄸ ㄸ ㅃ ㅉ, aspirated → ㅋ ㅌ ㅌ ㅍ ㅊ, voiced (+aspirated) → ㄱ ㄷ ㄷ ㅂ ㅈ;
   শ ষ স = sh (샤 시 슈 셰 쇼), but স before t th n l k p ṭ m r-less clusters = s; inherent vowel অ = 오;
   word-final inherent vowel dropped (kept after a cluster, after হ, in one-letter words);
   medial inherent vowel dropped between two pronounced syllables (করলাম 꼬를람 → korlam 꼴람);
   ্য after a consonant = doubled consonant (জন্য 존노), word-initial = 애 (ব্যাংক 뱅크); ্ব after a consonant = doubled/silent;
   codas: k→ㄱ, t ṭ→ㅅ, p→ㅂ, n ṇ ñ→ㄴ, m→ㅁ, ng ং→ㅇ, l→ㄹ (ল between vowels = ㄹㄹ: ভালো 발로), r → 르;
   other final consonants get ㅡ (바드, 쿠브) or 이 after ch j sh (아지, 마치, 데시). EXC = words whose sound the rules miss. */
const C = {"ক":"k","খ":"kh","গ":"g","ঘ":"gh","ঙ":"ng","চ":"c","ছ":"ch","জ":"j","ঝ":"jh","ঞ":"n","ট":"T","ঠ":"Th","ড":"D","ঢ":"Dh","ণ":"n",
  "ত":"t","থ":"th","দ":"d","ধ":"dh","ন":"n","প":"p","ফ":"ph","ব":"b","ভ":"bh","ম":"m","য":"j","র":"r","ল":"l","শ":"sh","ষ":"sh","স":"sh",
  "হ":"h","\uE001":"R","\uE002":"R","\uE003":"y","ৎ":"t"};
/* য় ড় ঢ় come as letter + nukta after NFC: one private letter each */
const NUK = w => w.normalize("NFC").replace(/য\u09BC|য়/g, "\uE003").replace(/ড\u09BC|ড়/g, "\uE001").replace(/ঢ\u09BC|ঢ়/g, "\uE002");
const V = {"অ":"o","আ":"a","ই":"i","ঈ":"i","উ":"u","ঊ":"u","ঋ":"ri","এ":"e","ঐ":"oi","ও":"o","ঔ":"ou"};
const S = {"া":"a","ি":"i","ী":"i","ু":"u","ূ":"u","ৃ":"ri","ে":"e","ৈ":"oi","ো":"o","ৌ":"ou"};
const HAS = "্";
/* words the rules miss (Latin sound spelling, same letters as above; E = 애) */
const EXC = {"কত":"koto","এত":"eto","যত":"joto","তত":"toto","অত":"oto","বড়":"boRo","মত":"moto","হল":"holo","ছিল":"chilo","গেল":"gelo",
  "এল":"elo","দিল":"dilo","নিল":"nilo","পেল":"pelo","খেল":"khelo","বলল":"bollo","করল":"korlo","হত":"hoto","কর":"koro","বল":"bolo","চল":"colo",
  "দেখ":"dekho","শোন":"shono","পড়":"poRo","আসসালামু":"asshalamu","সালাম":"salam","ওয়ালাইকুম":"oalaikum","ধন্যবাদ":"dhonnobad","জ্ঞান":"gEn",
  "ব্যাংক":"bEngk","ক্ষমা":"khoma","এক":"ek","কেন":"keno","যেন":"jeno","তো":"to","সব":"shob","অনেক":"onek","ভালো":"bhalo","ছোট":"choTo",
  "হয়":"hoy","নয়":"noy","কি":"ki","কী":"ki","বস":"bosho","বসুন":"boshun","লাগবে":"lagbe","আসবেন":"asben","আসুন":"ashun","ইনসু":"insu","সিউল":"siul","জনজু":"jonju","কোরিয়া":"koriya","স্টেশন":"sTeshon","বাস":"bas","বাসস্ট্যান্ড":"basTEnD","স্টপ":"sTop","দ্বিতীয়":"ditiyo","ভেতরে":"bhetore","বোতলের":"botoler","লাগল":"laglo","লাগলো":"laglo","দুঃখিত":"dukhito"};
function aksharas(w){
  const out = []; let i = 0; const a = [...NUK(w)];
  while (i < a.length){
    const ch = a[i];
    if (V[ch]){ out.push({c:[], v:V[ch], ind:1}); i++; }
    else if (C[ch] !== undefined){
      const cs = [ch]; i++;
      while (a[i] === HAS && C[a[i+1]] !== undefined){ cs.push(a[i+1]); i += 2; }
      let v = null, hasant = false;
      if (a[i] === HAS){ hasant = true; i++; }
      else if (S[a[i]]){ v = S[a[i]]; i++; }
      out.push({c:cs, v, hasant});
    } else if (ch === "ং"){ if (out.length) out[out.length-1].ng = 1; else out.push({c:[], v:null}); i++; }
    else if (ch === "ঁ" || ch === "ঃ" || ch === "‌" || ch === "‍"){ i++; }
    else { i++; }
  }
  return out;
}
/* consonant cluster letters -> list of phones (onset of this syllable; maybe a coda for the syllable before) */
function cluster(cs, initial){
  let ph = cs.map(c => C[c]);
  if (cs.length > 1){
    if (cs[0] === "ক" && cs[1] === "ষ"){ ph = initial ? ["kh"] : ["k","kh"]; return ph; }
    if (cs[0] === "জ" && cs[1] === "ঞ"){ return initial ? ["g"] : ["g","g"]; }
    const last = cs[cs.length-1];
    if (last === "য" && cs[cs.length-2] === "র"){ ph[ph.length-1] = "j"; return ph; }
    if (last === "য"){ ph.pop(); if (!initial) ph.push(ph[ph.length-1]); return {ph, ya: initial}; }
    if (last === "ব" && cs.length > 1 && cs[0] !== "ম"){ ph.pop(); if (!initial) ph.push(ph[ph.length-1]); }
    if (cs[0] === "স" && /^(t|th|n|l|k|p|T|ph|m|kh)$/.test(ph[1]||"")) ph[0] = "s";
    if (cs[0] === "শ" && ph[1] === "r") ph[0] = "sh";
  }
  return ph;
}
function phones(w){
  if (EXC[w]) return EXC[w];
  const A = aksharas(w), n = A.length;
  /* which inherent vowels are spoken */
  const keep = A.map(x => x.v === null && !x.hasant && x.c.length ? true : null);
  const order = [n - 1, ...Array.from({length: n - 1}, (_, k) => k)];
  for (const i of order) if (keep[i] !== null) {
    const x = A[i];
    if (i === n - 1){ keep[i] = (n === 1) || x.c.length > 1 || x.c[0] === "হ" || (x.c[0] === "ব" && i >= 1 && (A[i-1].v === "a" || A[i-1].v === "e" || (i >= 2 && !A[i-1].v && A[i-1].c.length === 1))) ? true : false;
      if (x.c[0] === "\uE003") keep[i] = false; if (x.ng) keep[i] = true; continue; }
    if (i === 0) { keep[i] = true; continue; }
    const prevSpoken = A[i-1].v || A[i-1].ind || keep[i-1] === true;
    const nx = A[i+1]; const nxConj = nx.c.length > 1;
    const nxSpoken = nx.v || nx.ind || (i + 1 < n - 1 && !nx.hasant) || (i + 1 === n - 1 && keep[n - 1] === true);
    keep[i] = !(prevSpoken && nxSpoken && x.c.length === 1 && !nxConj && !x.ng);
  }
  A.forEach((x, i) => { if (i > 0 && x.c.length && A[i-1].c.length === 1 && A[i-1].c[0] === "স" && keep[i-1] === false) A[i-1].sToS = 1; });
  let s = "";
  A.forEach((x, i) => {
    let c = x.c.length ? cluster(x.c, i === 0 || (i > 0 && !A[i-1].c.length && false)) : [];
    let ya = false; if (!Array.isArray(c)){ ya = c.ya; c = c.ph; }
    if (x.sToS) c = ["s"];
    if (i === 0 && x.c.length > 1 && x.c[x.c.length-1] === "য") { /* initial C+ya */ }
    let v = x.v || (x.ind ? x.v : (keep[i] ? "o" : ""));
    if (x.ind) v = x.v;
    if (ya){ if (v === "a" || v === "o" || v === "") v = v ? "E" : ""; }
    if (x.c[0] === "\uE003" && x.c.length === 1){ /* glide */ c = ["y"]; if (!v) { v = "i"; c = []; } }
    s += c.join(".") + (c.length ? "." : "") + v + (x.ng ? "NG" : "") + "|";
  });
  return s;
}
/* phone string -> Hangul */
const ON = {k:"ㄲ",kh:"ㅋ",g:"ㄱ",gh:"ㄱ",c:"ㅉ",ch:"ㅊ",j:"ㅈ",jh:"ㅈ",T:"ㄸ",Th:"ㅌ",D:"ㄷ",Dh:"ㄷ",t:"ㄸ",th:"ㅌ",d:"ㄷ",dh:"ㄷ",n:"ㄴ",
  p:"ㅃ",ph:"ㅍ",b:"ㅂ",bh:"ㅂ",m:"ㅁ",r:"ㄹ",R:"ㄹ",l:"ㄹ",sh:"ㅅ",s:"ㅅ",h:"ㅎ",ng:"ㅇ",y:"ㅇ","":"ㅇ"};
const CODA = {k:"ㄱ",T:"ㅌ",t:"ㅌ",p:"ㅂ",n:"ㄴ",m:"ㅁ",ng:"ㅇ",NG:"ㅇ",l:"ㄹ"};
const GEM = {k:"ㄱ",kh:"ㄱ",g:"ㄱ",gh:"ㄱ",T:"ㅅ",Th:"ㅅ",D:"ㅅ",Dh:"ㅅ",t:"ㅅ",th:"ㅅ",d:"ㅅ",dh:"ㅅ",c:"ㅅ",ch:"ㅅ",j:"ㅅ",jh:"ㅅ",p:"ㅂ",ph:"ㅂ",b:"ㅂ",bh:"ㅂ",sh:"ㅅ",s:"ㅅ"};
const VJ = {a:"ㅏ",i:"ㅣ",u:"ㅜ",e:"ㅔ",o:"ㅗ",E:"ㅐ"};
const VY = {a:"ㅑ",i:"ㅣ",u:"ㅠ",e:"ㅖ",o:"ㅛ",E:"ㅒ"};
const {tcoda} = require("../core/rdfix.js");   /* final t = ㅅ (textbook readings, RYU 2026-12-17) */
const L = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", MV = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ", T = " ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ";
const syl = (o, v, t) => String.fromCharCode(0xAC00 + (L.indexOf(o) * 21 + MV.indexOf(v)) * 28 + (t ? T.indexOf(t) : 0));
function fixNg(q){ const o = []; q.forEach((t, k) => { o.push(t); if (t.c === "ng" && q[k+1] && (q[k+1].c === "l" || q[k+1].c === "r")) o.push({c:"g"}); }); return o; }
function toSeq(p){
  /* flat list of tokens: {c:phone} or {v:vowel} */
  if (!p.includes("|")) { /* EXC Latin spelling */
    const out = []; let i = 0;
    while (i < p.length){
      const two = p.slice(i, i+2);
      if (/^(kh|gh|ch|jh|Th|Dh|th|dh|ph|bh|sh|ng)$/.test(two)){ out.push({c:two}); i += 2; continue; }
      if (two === "oi" || two === "ou"){ out.push({v:"o"}, {v: two[1]}); i += 2; continue; }
      const ch = p[i]; if ("aeiouE".includes(ch)) out.push({v:ch}); else out.push({c:ch}); i++;
    }
    return fixNg(out);
  }
  const out = [];
  p.split("|").filter(Boolean).forEach(a => {
    a.split(".").forEach(t => {
      if (!t) return;
      let ng = false; if (t.endsWith("NG")){ ng = true; t = t.slice(0, -2); }
      if (t === "oi" || t === "ou"){ out.push({v:"o"}, {v:t[1]}); }
      else if (t === "ri"){ out.push({c:"r"}, {v:"i"}); }
      else if ("aeiouE".includes(t) && t.length === 1) out.push({v:t});
      else if (t) out.push({c:t});
      if (ng) out.push({c:"ng"});
    });
  });
  return fixNg(out);
}
function hangul(seq){
  let r = ""; let i = 0; const n = seq.length;
  let pend = null; /* [onset jamo, vowel jamo] not yet closed */
  const flush = (coda) => { if (pend){ r += syl(pend[0], pend[1], coda || ""); pend = null; } };
  while (i < n){
    const t = seq[i];
    if (t.v){ flush(); pend = ["ㅇ", VJ[t.v]]; i++; continue; }
    /* consonant run */
    const run = []; while (i < n && seq[i].c){ run.push(seq[i].c); i++; }
    const vAfter = i < n ? seq[i].v : null;
    const onset = vAfter ? run.pop() : null;
    /* coda for the pending syllable from the first consonant of the run */
    let rest = run;
    if (pend && rest.length){
      const f = rest[0], nx = rest[1] || onset;
      let cd = null;
      if (f === "l") cd = "ㄹ";
      else if (GEM[f] && nx && GEM[nx] && f.replace("h", "") === nx.replace("h", "")) cd = GEM[f];
      else if (CODA[f] && !(/^(k|t|T|p)$/.test(f) && /^(n|m|r|R|l)$/.test(nx || ""))) cd = CODA[f];
      if (cd){ flush(cd); rest = rest.slice(1); }
    } else if (pend && !rest.length && onset === "l" && vAfter){ flush("ㄹ"); }
    flush();
    for (const c of rest){ const y = /^(c|ch|j|jh|sh)$/.test(c); r += syl(c === "c" ? "ㅊ" : ON[c], y ? "ㅣ" : "ㅡ", ""); }
    if (onset !== null && onset !== undefined){
      const v = seq[i].v; i++;
      if (onset === "sh") pend = ["ㅅ", VY[v]];
      else if (onset === "y") pend = ["ㅇ", VY[v]];
      else pend = [ON[onset], VJ[v]];
    }
  }
  flush();
  return r;
}
function word(w){ return hangul(toSeq(phones(w))); }
function rd(text){
  return String(text).replace(/।/g, ".").replace(/[ঀ-৿‌‍]+/g, m => /^[০-৯]+$/.test(m) ? m.replace(/[০-৯]/g, d => d.charCodeAt(0) - 0x9E6) : word(m))
    .replace(/\s*\.\s*$/, "").replace(/\s+/g, " ").trim();
}
module.exports = {rd: t => tcoda(rd(t)), word, phones, EXC};
if (require.main === module){ for (const a of process.argv.slice(2)) console.log(a, "→", rd(a), " ", phones(a)); }
