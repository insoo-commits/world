/* Language pack: Vietnamese (베트남어, Tiếng Việt), SpeakWorld's own pack (tools/vi/build.js). */
/* Vietnamese-only rules, loaded before app.js (classic scripts share top-level names). */
/* Vietnamese is written in Latin letters, one syllable per written word: no repeat mark; the tone of each syllable is in its marks */
function rep(t){return t}
/* v1.24.0 RYU 2026-12-01: words with two meanings show the one THIS sentence uses (NSENSE rules read the Korean line, b = text before the word, a = after, lo = whole line) */
const NSENSE={};const nmean=(t,lo,ko)=>{const r=NSENSE[t];if(r&&ko!==undefined){const i=lo.indexOf(t),b=i<0?"":lo.slice(0,i),a=i<0?"":lo.slice(i+t.length);for(const [f,m] of r){if(typeof f==="function"?f(ko,b,a,lo):f.test(ko))return m}}return NDICT[t]};
/* tone marks (6 tones) above each syllable on word cards: the tone comes from the mark on the vowel
   (none ngang, ` huyền, ´ sắc, ̉ hỏi, ~ ngã, ̣ nặng); loanwords and names (letters f j w z, Insu, Grab, ATM) get none */
const TN=(()=>{const L="A-Za-zÀ-ÿĂăĐđĨĩŨũƠơƯưẠ-ỹ";
  const SKIP=/[fjwzFJWZ]|^(insu|grab|seoul|jeonju|busan|atm|sim|pin|ok|qr|usd|km|kg|cm|mm|app|wifi|email|video|bus|taxi|visa|pizza|kimchi|bibimbap|kpop|covid|camera|karaoke)$/i;
  const TO={"̀":"t2","́":"t3","̉":"t4","̃":"t5","̣":"t6"};
  const tone=y=>y.tn;
  const seg=t=>{const o=[],re=new RegExp("["+L+"]+","g");let m;while((m=re.exec(t))){const w=m[0];if(SKIP.test(w)||(w.length>1&&w===w.toUpperCase()))continue;
    let tn="t1";for(const ch of w.normalize("NFD"))if(TO[ch]){tn=TO[ch];break}o.push({i:m.index,n:w.length,ci:0,ini:w,tn})}return o};
  const MK={t1:'M2 4H14',t2:'M2 5.5Q8 7 14 10.5',t3:'M2 8.5Q9 7.5 14 1.5',t4:'M2 5Q7 11.5 14 5.5',t5:'M2 6.5L6.5 8M8.5 6L14 1.5',t6:'M4 8.5L9 11.5'};
  return {seg,tone,MK}})();
const TLEG=[["t1","ngang 평평"],["t2","huyền 내려감"],["t3","sắc 올라감"],["t4","hỏi 꺾여 올라감"],["t5","ngã 끊겼다 올라감"],["t6","nặng 짧게 뚝"]];
/* ※ notes: the known words of a sentence, longest phrase first (up to 4 syllables) */
const VL="a-zà-ỹđ";
function LWORDS(lo,w,seen,out){const hw=(w||"").toLowerCase().replace(/[…?!.,]/g," ").replace(/\s+/g," ").trim();const H=" "+hw+" ";
  const ws=lo.toLowerCase().match(new RegExp("["+VL+"0-9]+","g"))||[];
  for(let i=0;i<ws.length;){let hit=null,len=1;for(let L=Math.min(4,ws.length-i);L>=1;L--){const t=ws.slice(i,i+L).join(" ");if(NDICT[t]!==undefined){hit=t;len=L;break}}
    i+=len;if(!hit||len===ws.length||seen.has(hit)||hit===hw||(hw&&H.includes(" "+hit+" ")))continue;seen.add(hit);out.push(hit)}}
/* the headword in an example: whole words, any case; "đi … không" marks each part */
const LHL=(text,w)=>{let e=esc(text);if(!w)return e;const ps=w.split(/\s*…\s*/).map(x=>x.replace(/[?!.]/g,"").trim()).filter(Boolean);
  for(const p of ps){const k=esc(p);const re=new RegExp("(^|[^"+VL+"A-ZÀ-ỸĐ0-9])("+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")(?![0-9"+VL+"A-ZÀ-ỸĐ])","i");const m=re.exec(e);if(!m)continue;const i=m.index+m[1].length;e=e.slice(0,i)+"<mark>"+m[2]+"</mark>"+e.slice(i+m[2].length)}
  return e};
/* v1.24.0 RYU 2026-12-01: note meanings that must follow the sentence */
Object.assign(NSENSE,{ngon:[[/잘 자/,"푹(잘 자다)"]],"tối":[[/어두/,"어둡다"]],"cùng":[[/마지막/,"마지막(cuối cùng)"]],"đồng":[[/논|들판/,"논·들판"]],"vàng":[[/금/,"금"]],"cô":[[(k,b,a,lo)=>/cô bé/i.test(lo),"소녀(cô bé)"],[(k,b,a,lo)=>/cô ấy/i.test(lo),"그녀(cô ấy)"]],"bà":[[(k,b,a,lo)=>/Đức Bà/i.test(lo),"성모(Đức Bà)"]],"cần":[[(k,b,a,lo)=>/Cần Thơ/.test(lo),"껀터(지명)"]]});
/* v1.40.0 RYU 2026-12-03: words for a sentence that would otherwise have no ※ note (pattern and letter lessons); only used then, so other notes stay as they were. word: [meaning, reading] */
const NEXTRA={"việt nam": ["베트남", "비엣 남"], "hà nội": ["하노이", "하 노이"], "mồ": ["무덤", "모"], "số": ["수, 번호", "쏘"], "nông dân": ["농부", "농 전"], "cấy": ["모를 심다", "꺼이"], "cân": ["킬로(그램)", "껀"], "đừng": ["~하지 마세요", "등"], "lo": ["걱정하다", "로"]};
