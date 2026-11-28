/* Language pack: Vietnamese (베트남어, Tiếng Việt), SpeakWorld's own pack (tools/vi/build.js). */
/* Vietnamese-only rules, loaded before app.js (classic scripts share top-level names). */
/* Vietnamese is written in Latin letters, one syllable per written word: no repeat mark; the tone of each syllable is in its marks */
function rep(t){return t}
const nmean=(t,lo,ko)=>NDICT[t];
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
