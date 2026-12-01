/* Language pack: Spanish (스페인어, Español; Central American), SpeakWorld's own pack (tools/es/build.js). */
/* Spanish-only rules, loaded before app.js (classic scripts share top-level names). */
/* Spanish is written in Latin letters with accents (á é í ó ú ñ ü): no repeat mark, no tones, no letter-run wrapping.
   Verbs and nouns change their endings (hablar: hablo, hablamos; cansado: cansada; casa: casas), so the word finders below
   also match a word by its stem (the same stem rule as tools/es/build.js); accents are ignored when matching. */
function rep(t){return t}
/* v1.24.0 RYU 2026-12-01: words with two meanings show the one THIS sentence uses (NSENSE rules read the Korean line, b = text before the word, a = after, lo = whole line) */
const NSENSE={};const nmean=(t,lo,ko)=>{const r=NSENSE[t];if(r&&ko!==undefined){const i=lo.indexOf(t),b=i<0?"":lo.slice(0,i),a=i<0?"":lo.slice(i+t.length);for(const [f,m] of r){if(typeof f==="function"?f(ko,b,a,lo):f.test(ko))return m}}return NDICT[t]};
const ES_W=/[a-záéíóúñü]+/g;
const esFold=s=>String(s).toLowerCase().normalize("NFD").replace(/[̀-̂̄-̈]/g,"").normalize("NFC");   /* keeps ñ (n + U+0303) */
const esStem=w=>{w=esFold(w).replace(/[¿?¡!.,]/g,"").replace(/(ar|er|ir)se$/,"$1");if(/(ar|er|ir)$/.test(w)&&w.length>=4)return w.slice(0,-2);
  const b=w.replace(/(es|os|as|s)$/,"").replace(/[oae]$/,"");return b.length>=3?b:w};
/* known word for a sentence word: the word itself, else the longest one-word dictionary entry whose stem starts it (3+ letters) */
let ES_IDX=null,ES_F=null;
const esIndex=()=>{if(ES_IDX)return ES_IDX;ES_IDX=[];ES_F={};for(const k in NDICT){ES_F[esFold(k)]=k;if(!k.includes(" ")){const s=esStem(k);if(s.length>=3)ES_IDX.push([s,k])}}ES_IDX.sort((a,b)=>b[0].length-a[0].length);return ES_IDX};
const esBase=x=>{if(NDICT[x]!==undefined)return x;esIndex();const f=esFold(x);if(ES_F[f])return ES_F[f];for(const [s,k] of ES_IDX)if(f.startsWith(s)&&f.length-s.length<=5)return k;return null};
/* ※ notes: the known words of a sentence, longest phrase first (up to 4 words), then each word by its stem */
function LWORDS(lo,w,seen,out){const hw=(w||"").replace(/[¿?¡!.,…]/g,"").replace(/\s+/g," ").trim().toLowerCase();const hws=new Set(hw.split(" "));
  const ws=(lo.toLowerCase().match(ES_W)||[]);esIndex();
  for(let i=0;i<ws.length;){let hit=null,len=1;for(let L=Math.min(4,ws.length-i);L>=1;L--){const t=ws.slice(i,i+L).join(" ");const b=L===1?esBase(t):(NDICT[t]!==undefined?t:(ES_F[esFold(t)]||null));if(b){hit=b;len=L;break}}
    i+=len;if(!hit||len===ws.length&&ws.length>1||seen.has(hit)||hit===hw||(len===1&&hws.has(hit))||(hw&&hw.includes(" ")&&hw.includes(hit)))continue;seen.add(hit);out.push(hit)}}
/* the headword in an example: the whole phrase, else each word of it by its stem (hablar: hablo; cansado: cansada) */
const LHL=(text,w)=>{const e=esc(text);if(!w)return e;const ps=w.split(/\s*(?:·|…)\s*/).map(x=>x.replace(/[¿?¡!.,]/g,"").trim()).filter(Boolean);let o=e;
  const L="a-zA-ZáéíóúñüÁÉÍÓÚÑÜ",q=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),B="(^|[^"+L+"])",A="(?!["+L+"])";
  /* a stem without accents matches the word with or without them */
  const acc=s=>q(s).replace(/a/g,"[aá]").replace(/e/g,"[eé]").replace(/i/g,"[ií]").replace(/o/g,"[oó]").replace(/u/g,"[uúü]");
  for(const p of ps){let m=new RegExp(B+"("+q(esc(p))+")"+A,"i").exec(o);
    if(!m&&!/^-/.test(p)){const parts=p.split(/\s+/);if(parts.length===1){const s=esStem(p);if(s.length>=3)m=new RegExp(B+"("+acc(s)+"["+L+"]*)","i").exec(o)}
      else{for(const x of parts){if(x.length<3)continue;const s=esStem(x);const r=new RegExp(B+"("+acc(s.length>=3?s:esFold(x))+"["+L+"]*)","i").exec(o);if(r){const i=r.index+r[1].length;o=o.slice(0,i)+"<mark>"+r[2]+"</mark>"+o.slice(i+r[2].length)}}continue}}
    if(!m)continue;const i=m.index+m[1].length;o=o.slice(0,i)+"<mark>"+m[2]+"</mark>"+o.slice(i+m[2].length)}
  return o};
/* v1.24.0 RYU 2026-12-01: note meanings that must follow the sentence */
Object.assign(NSENSE,{hoy:[[(k,b,a,lo)=>/hoyo/i.test(lo),"구멍(hoyo)"]],"sí":[[(k,b,a,lo)=>/\bsi\b/i.test(lo)&&!/sí/i.test(lo),"만약(si)"]],"mañana":[[/아침/,"아침(la mañana)"]],casa:[[/거의/,"거의(casi)"]],ayuda:[[/차장/,"차장(ayudante)"]],"baño":[[/씻어/,"씻다(bañarse)"]],hijo:[[/딸/,"딸(hija)"]],comprar:[[/약속/,"약속(compromiso)"]],pagar:[[/쪽/,"쪽(página)"]],jugo:[[/놀|축구/,"놀다(jugar)"]],"¿cuándo":[[(k,b,a,lo)=>!/\?/.test(lo),"~할 때(cuando)"]],iglesia:[[/성당/,"성당·교회"]],bien:[[/아주/,"아주(bien)"]],trabajo:[[/수고/,"수고했어요(buen trabajo)"]]});
