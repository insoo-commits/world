/* Language pack: Rwandan (르완다어, Kinyarwanda), from RWANDA Lang v1.33 (insoo-commits/rwanda-app), made by tools/rw/split.js. */
/* Rwandan-only rules, loaded before app.js (classic scripts share top-level names). */
/* Kinyarwanda is written in Latin letters: no repeat mark, no tone marks (tones are not written), no letter-run wrapping */
function rep(t){return t}
/* v1.24.0 RYU 2026-12-01: words with two meanings show the one THIS sentence uses (NSENSE rules read the Korean line, b = text before the word, a = after, lo = whole line) */
const NSENSE={};const nmean=(t,lo,ko)=>{const r=NSENSE[t];if(r&&ko!==undefined){const i=lo.indexOf(t),b=i<0?"":lo.slice(0,i),a=i<0?"":lo.slice(i+t.length);for(const [f,m] of r){if(typeof f==="function"?f(ko,b,a,lo):f.test(ko))return m}}return NDICT[t]};
/* ※ notes: the known words of a sentence (RWANDA Lang notesOf); app.js notesOf calls this instead of its Lao/Thai splitter */
function LWORDS(lo,w,seen,out){const hw=(w||"").replace(/[…?!]/g,"").trim().toLowerCase().replace(/’/g,"'");const hws=new Set(hw.split(/\s+/));
  const ws=(lo.toLowerCase().replace(/’/g,"'").match(/[a-z][a-z'\-]*/g)||[]).map(x=>x.replace(/-+$/,""));
  for(let i=0;i<ws.length;){let hit=null,len=1;for(let L=Math.min(4,ws.length-i);L>=1;L--){const t=ws.slice(i,i+L).join(" ");if(NDICT[t]!==undefined){hit=t;len=L;break}}
    if(!hit){let x=ws[i];const k=x.indexOf("'");if(k>0&&NDICT[x.slice(k+1)]!==undefined)hit=x.slice(k+1);else{if(k>0)x=x.slice(k+1);for(const v of "iua")if(NDICT[v+x]!==undefined){hit=v+x;break}}}
    i+=len;if(!hit||seen.has(hit)||hit===hw||(len===1&&hws.has(hit))||(hw.length>3&&hit.length>3&&hw.includes(hit)&&hit.includes(" ")))continue;seen.add(hit);out.push(hit)}}
/* the headword in an example: whole words, any case (RWANDA Lang hl) */
const LHL=(text,w)=>{const e=esc(text);if(!w)return e;const k=esc(w.replace(/[…?!]/g,"").trim());if(!k)return e;const re=new RegExp("(^|[^A-Za-z'’])("+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")(?![A-Za-z])","i");const m=re.exec(e);if(!m)return e;const i=m.index+m[1].length;return e.slice(0,i)+"<mark>"+m[2]+"</mark>"+e.slice(i+m[2].length)};
/* RWANDA Lang moved bundles (IDMAP1): moves saved progress once (rw-idv), same as RWANDA Lang did */
function LMIGRATE(store){let known=store.get("rw-known",{});const saved=store.get("rw-sel",{});const IDMAP1={"4-02-01": "4-07-04", "6-01-09": "6-02-10", "6-04-04": "6-02-11", "6-04-05": "6-02-12", "6-01-10": "6-01-09", "6-01-11": "6-01-10", "6-01-12": "6-01-11", "6-01-13": "6-01-12", "6-01-14": "6-01-13", "6-01-15": "6-01-14", "6-01-16": "6-01-15", "6-01-17": "6-01-16", "6-01-18": "6-01-17", "6-01-19": "6-01-18", "6-01-20": "6-01-19", "6-01-21": "6-01-20", "6-01-22": "6-01-21", "6-01-23": "6-01-22", "6-01-24": "6-01-23", "6-01-25": "6-01-24", "6-01-26": "6-01-25", "6-01-27": "6-01-26", "6-01-28": "6-01-27", "6-01-29": "6-01-28"};if(store.get("rw-idv",0)<1){const k2={};for(const k in known){const m=/^(\d-\d{2}-\d{2})::/.exec(k);k2[m&&IDMAP1[m[1]]?IDMAP1[m[1]]+k.slice(m[1].length):k]=known[k]}known=k2;store.set("rw-known",known);if(saved.bun)for(const k in saved.bun)if(IDMAP1[saved.bun[k]])saved.bun[k]=IDMAP1[saved.bun[k]];store.set("rw-sel",saved);store.set("rw-idv",1)}
return {known,saved}}
/* v1.24.0 RYU 2026-12-01: note meanings that must follow the sentence */
NDICT.ubugari="너비";
Object.assign(NSENSE,{isoko:[[k=>/수원|샘/.test(k)&&!/시장/.test(k),"수원·샘"]],urutoki:[[/바나나 밭/,"바나나 밭"]],igare:[[/수레/,"수레"]],gabanya:[[/나눠|나누/,"나누다"]],kurira:[[/올라|오르/,"오르다"]],umutima:[[/심장/,"심장"]],isi:[[/지구/,"지구"]],ubuzima:[[/생활|삶/,"삶·생활"]],ikirere:[[/하늘/,"하늘"]],ikibazo:[[/문제/,"문제"]],yahagurutse:[[/일어/,"일어났다"]],imibare:[[/숫자/,"숫자"]],umugore:[[/여자/,"여자"]],ejo:[[/미래/,"미래"]]});
