/* Language pack: Mongolian (몽골어, Монгол хэл), SpeakWorld's own pack (tools/mn/build.js). */
/* Mongolian-only rules, loaded before app.js (classic scripts share top-level names). */
/* Mongolian is written in Cyrillic with spaces between words: no repeat mark, no tones. Words take endings (Монголд, хоолоо, явна),
   so the word finders below also match a word by its stem (the same stem rule as tools/mn/build.js). */
function rep(t){return t}
const nmean=(t,lo,ko)=>NDICT[t];
const MN_W=/[Ѐ-ӿ]+/g;
const mnStem=w=>{w=w.toLowerCase().replace(/[?!.ьъ]/g,"");if(/х$/.test(w)&&w.length>=4){let b=w.slice(0,-1);while(/[аэоөиуүы]$/.test(b)&&b.length>2)b=b.slice(0,-1);return b}
  let b=w.replace(/[аэоөуүиы]н$/,"").replace(/[аэоөуүи]$/,"");if(b.length>=4)b=b.replace(/[аэоөуү]([бвгджзлмнрстхцчш])$/,"$1");return b.length>=2?b:w};
/* known word for a sentence word: the word itself, else the longest dictionary word whose stem starts it (3+ letters) */
let MN_IDX=null;
const mnIndex=()=>{if(MN_IDX)return MN_IDX;MN_IDX=[];for(const k in NDICT)if(!k.includes(" ")){const s=mnStem(k);if(s.length>=3)MN_IDX.push([s,k])}MN_IDX.sort((a,b)=>b[0].length-a[0].length);return MN_IDX};
const mnBase=x=>{if(NDICT[x]!==undefined)return x;const y=x.replace(/[ьъ]/g,"");for(const [s,k] of mnIndex())if(y.startsWith(s.replace(/[ьъ]/g,""))&&y.length-s.length<=6)return k;return null};
/* ※ notes: the known words of a sentence, longest phrase first (up to 4 words), then each word by its stem */
function LWORDS(lo,w,seen,out){const hw=(w||"").replace(/[?!.,…]/g,"").replace(/\s+/g," ").trim().toLowerCase();const hws=new Set(hw.split(" "));
  const ws=(lo.toLowerCase().match(MN_W)||[]);
  for(let i=0;i<ws.length;){let hit=null,len=1;for(let L=Math.min(4,ws.length-i);L>=1;L--){const t=ws.slice(i,i+L).join(" ");const b=L===1?mnBase(t):(NDICT[t]!==undefined?t:null);if(b){hit=b;len=L;break}}
    i+=len;if(!hit||len===ws.length&&ws.length>1||seen.has(hit)||hit===hw||(len===1&&hws.has(hit))||(hw&&hw.includes(" ")&&hw.includes(hit)))continue;seen.add(hit);out.push(hit)}}
/* the headword in an example: the whole phrase, else each word of it by its stem (явах: явна, явъя; хүүхэд: хүүхдүүд) */
const LHL=(text,w)=>{const e=esc(text);if(!w)return e;const ps=w.split(/\s*(?:·|…)\s*/).map(x=>x.replace(/[?!.,]/g,"").trim()).filter(Boolean);let o=e;
  const q=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),B="(^|[^\\u0400-\\u04FF])",A="(?![\\u0400-\\u04FF])";
  for(const p of ps){let m=new RegExp(B+"("+q(esc(p))+")"+A,"i").exec(o);
    if(!m&&!/^-/.test(p)){const parts=p.split(/\s+/);if(parts.length===1){const s=mnStem(p);if(s.length>=2)m=new RegExp(B+"("+q(s)+"[\\u0400-\\u04FF]*)","i").exec(o)}
      else{for(const x of parts){const s=mnStem(x);const r=new RegExp(B+"("+q(s.length>=2?s:x)+"[\\u0400-\\u04FF]*)","i").exec(o);if(r){const i=r.index+r[1].length;o=o.slice(0,i)+"<mark>"+r[2]+"</mark>"+o.slice(i+r[2].length)}}continue}}
    if(!m)continue;const i=m.index+m[1].length;o=o.slice(0,i)+"<mark>"+m[2]+"</mark>"+o.slice(i+m[2].length)}
  return o};
