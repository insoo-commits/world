/* Language pack: Indonesian (인도네시아어, Bahasa Indonesia), SpeakWorld's own pack (tools/id/build.js). */
/* Indonesian-only rules, loaded before app.js (classic scripts share top-level names). */
/* Indonesian is written in Latin letters: no repeat mark, no tone marks (no tones), no letter-run wrapping */
function rep(t){return t}
/* v1.24.0 RYU 2026-12-01: words with two meanings show the one THIS sentence uses (NSENSE rules read the Korean line, b = text before the word, a = after, lo = whole line) */
const NSENSE={};const nmean=(t,lo,ko)=>{const r=NSENSE[t];if(r&&ko!==undefined){const i=lo.indexOf(t),b=i<0?"":lo.slice(0,i),a=i<0?"":lo.slice(i+t.length);for(const [f,m] of r){if(typeof f==="function"?f(ko,b,a,lo):f.test(ko))return m}}return NDICT[t]};
/* ※ notes: the known words of a sentence, longest phrase first (up to 4 words); a doubled word (anak-anak) is looked up whole, then as its parts */
function LWORDS(lo,w,seen,out){const hw=(w||"").replace(/[…?!.,]/g,"").trim().toLowerCase();const H=" "+hw.replace(/-/g," ")+" ";
  const ws=lo.toLowerCase().match(/[a-z][a-z\-]*/g)||[];
  for(let i=0;i<ws.length;){let hit=null,len=1;for(let L=Math.min(4,ws.length-i);L>=1;L--){const t=ws.slice(i,i+L).join(" ");if(NDICT[t]!==undefined){hit=t;len=L;break}}
    if(!hit&&ws[i].includes("-")){const p=ws[i].split("-")[0];if(NDICT[p]!==undefined)hit=p}
    i+=len;if(!hit||seen.has(hit)||hit===hw||H.includes(" "+hit+" "))continue;seen.add(hit);out.push(hit)}}
/* the headword in an example: whole words, any case; a single word also finds it with endings and verb prefixes (makan: makanannya, dimakan) */
const LHL=(text,w)=>{const e=esc(text);if(!w)return e;const ps=w.split(/\s*(?:·|…)\s*/).map(x=>x.replace(/[?!.,]/g,"").trim()).filter(Boolean);let o=e;
  for(const p of ps){const k=esc(p).replace(/[.*+?^${}()|[\]\\]/g,"\\$&");let re=new RegExp("(^|[^A-Za-z])("+k+")(?![A-Za-z])","i"),m=re.exec(o);
    if(!m&&!/\s/.test(p)&&p.length>2){re=new RegExp("(^|[^A-Za-z])((?:me[mn]?g?|ber?|di|ter|ke|pe[mn]?g?|se)?"+k+"(?:nya|lah|kah|kan|an|i|mu|ku)*)(?![A-Za-z])","i");m=re.exec(o)}
    if(!m)continue;const i=m.index+m[1].length;o=o.slice(0,i)+"<mark>"+m[2]+"</mark>"+o.slice(i+m[2].length)}
  return o};
/* v1.24.0 RYU 2026-12-01: note meanings that must follow the sentence */
Object.assign(NSENSE,{merah:[[/샬롯/,"샬롯(bawang merah)"]],kepala:[[/이장/,"이장(kepala desa)"]],coba:[[/해 보|먹어 보/,"해 보다"]],goreng:[[/볶/,"볶다·튀기다"]],dingin:[[/추워/,"춥다"]],kecil:[[/잘게/,"잘게"],[/어린/,"어린"]],tutup:[[/쉬어/,"쉬다(문 닫음)"]],buka:[[/장이 서/,"열다(장이 서다)"]]});
