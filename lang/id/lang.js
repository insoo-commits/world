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
/* v1.40.0 RYU 2026-12-03: words for a sentence that would otherwise have no ※ note (pattern and letter lessons); only used then, so other notes stay as they were. word: [meaning, reading] */
const NEXTRA={"ini": ["이것", "이니"], "air": ["물", "아이르"], "minum": ["마시다", "미눔"], "saya": ["저, 나", "사야"], "siap": ["준비됐다, 알겠다", "시압"], "pak": ["~님 (남자 어른)", "빡"], "jangan": ["~하지 마세요", "장안"], "khawatir": ["걱정하다", "카와띠르"], "umurnya": ["그(녀)의 나이", "우무르냐"], "tahun": ["해, 살", "따훈"], "meter": ["미터", "메뜨르"], "lagi": ["더", "라기"], "tas": ["가방", "따스"], "pernah": ["~한 적 있다", "쁘르나"], "ke": ["~에, ~로", "끄"], "kami": ["우리 (듣는 사람 빼고)", "까미"], "bola": ["공", "볼라"]};
