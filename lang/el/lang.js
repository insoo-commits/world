/* Language pack: Greek (그리스어, Ελληνικά), SpeakWorld's own pack (tools/el/build.js). */
/* Greek-only rules, loaded before app.js (classic scripts share top-level names). */
/* Greek is written in its own alphabet with spaces between words and a stress mark (ά έ ή ί ό ύ ώ): no repeat mark, no tones, no letter-run
   wrapping. Words change their endings (κάνω: κάνετε, έκανα; καλός: καλή, καλά), so the word finders below also match a word by its stem
   (the same stem rule as tools/el/build.js); stress marks, case and the final ς are ignored when matching. */
function rep(t){return t}
/* v1.24.0 RYU 2026-12-01: words with two meanings show the one THIS sentence uses (NSENSE rules read the Korean line, b = text before the word, a = after, lo = whole line) */
const NSENSE={};const nmean=(t,lo,ko)=>{const r=NSENSE[t];if(r&&ko!==undefined){const i=lo.indexOf(t),b=i<0?"":lo.slice(0,i),a=i<0?"":lo.slice(i+t.length);for(const [f,m] of r){if(typeof f==="function"?f(ko,b,a,lo):f.test(ko))return m}}return NDICT[t]};
const EL_W=/[Ά-ώἀ-῿]+/g;
const elFold=s=>String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").normalize("NFC").replace(/ς/g,"σ");
const EL_END=/(ομαστε|οσαστε|ονται|ομουν|ουσαμε|ουσατε|ουσαν|ομαι|εσαι|εται|ουμε|ουνε|αμε|ατε|ουν|ετε|εισ|ειτε|ει|ω|οσ|ου|ον|οι|ουσ|ων|ασ|εσ|α|η|ησ|ο|ι|ια|ιο|ιου|ιων|ε|ησα|ησε|ισα|ισε|σα|σε|ξα|ξε|ψα|ψε|ηκα|ηκε)$/;
const elStem=w=>{w=elFold(w).replace(/[;!.,·]/g,"");const b=w.replace(EL_END,"");return b.length>=3?b:w.length>4?w.slice(0,-2):w};
/* known word for a sentence word: the word itself, else the longest one-word dictionary entry whose stem starts it (3+ letters) */
let EL_IDX=null,EL_F=null;
const elIndex=()=>{if(EL_IDX)return EL_IDX;EL_IDX=[];EL_F={};for(const k in NDICT){EL_F[elFold(k)]=k;if(!k.includes(" ")){const s=elStem(k);if(s.length>=3)EL_IDX.push([s,k])}}EL_IDX.sort((a,b)=>b[0].length-a[0].length);return EL_IDX};
const elBase=x=>{if(NDICT[x]!==undefined)return x;elIndex();const f=elFold(x);if(EL_F[f])return EL_F[f];for(const [s,k] of EL_IDX)if(f.startsWith(s)&&f.length-s.length<=6)return k;return null};
/* ※ notes: the known words of a sentence, longest phrase first (up to 4 words), then each word by its stem */
function LWORDS(lo,w,seen,out){const hw=(w||"").replace(/[;!.,…]/g,"").replace(/\s+/g," ").trim().toLowerCase();const hws=new Set(hw.split(" "));
  const ws=(lo.toLowerCase().match(EL_W)||[]);elIndex();
  for(let i=0;i<ws.length;){let hit=null,len=1;for(let L=Math.min(4,ws.length-i);L>=1;L--){const t=ws.slice(i,i+L).join(" ");const b=L===1?elBase(t):(NDICT[t]!==undefined?t:(EL_F[elFold(t)]||null));if(b){hit=b;len=L;break}}
    i+=len;if(!hit||len===ws.length&&ws.length>1||seen.has(hit)||hit===hw||(len===1&&hws.has(hit))||(hw&&hw.includes(" ")&&hw.includes(hit)))continue;seen.add(hit);out.push(hit)}}
/* the headword in an example: the whole phrase, else each word of it by its stem (κάνω: κάνετε; καλός: καλή), stress marks ignored */
const LHL=(text,w)=>{const e=esc(text);if(!w)return e;const ps=w.split(/\s*(?:·|…)\s*/).map(x=>x.replace(/[;!.,]/g,"").trim()).filter(Boolean);let o=e;
  const L="\\u0386-\\u03ce\\u1f00-\\u1fff",q=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),B="(^|[^"+L+"])",A="(?!["+L+"])";
  const AC={"α":"[αά]","ε":"[εέ]","η":"[ηή]","ι":"[ιίϊΐ]","ο":"[οό]","υ":"[υύϋΰ]","ω":"[ωώ]","σ":"[σς]"};
  const acc=s=>[...elFold(s)].map(c=>AC[c]||q(c)).join("");
  for(const p of ps){let m=new RegExp(B+"("+acc(p)+")"+A,"i").exec(o);
    if(!m&&!/^-/.test(p)){const parts=p.split(/\s+/);if(parts.length===1){const s=elStem(p);if(s.length>=2)m=new RegExp(B+"("+acc(s)+"["+L+"]*)","i").exec(o)}
      else{for(const x of parts){if(elFold(x).length<3)continue;const s=elStem(x);const r=new RegExp(B+"("+acc(s.length>=3?s:x)+"["+L+"]*)","i").exec(o);if(r){const i=r.index+r[1].length;o=o.slice(0,i)+"<mark>"+r[2]+"</mark>"+o.slice(i+r[2].length)}}continue}}
    if(!m)continue;const i=m.index+m[1].length;o=o.slice(0,i)+"<mark>"+m[2]+"</mark>"+o.slice(i+m[2].length)}
  return o};
