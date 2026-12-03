/* Language pack: Mongolian (몽골어, Монгол хэл), SpeakWorld's own pack (tools/mn/build.js). */
/* Mongolian-only rules, loaded before app.js (classic scripts share top-level names). */
/* Mongolian is written in Cyrillic with spaces between words: no repeat mark, no tones. Words take endings (Монголд, хоолоо, явна),
   so the word finders below also match a word by its stem (the same stem rule as tools/mn/build.js). */
function rep(t){return t}
/* v1.24.0 RYU 2026-12-01: words with two meanings show the one THIS sentence uses (NSENSE rules read the Korean line, b = text before the word, a = after, lo = whole line) */
const NSENSE={};const nmean=(t,lo,ko)=>{const r=NSENSE[t];if(r&&ko!==undefined){const i=lo.indexOf(t),b=i<0?"":lo.slice(0,i),a=i<0?"":lo.slice(i+t.length);for(const [f,m] of r){if(typeof f==="function"?f(ko,b,a,lo):f.test(ko))return m}}return NDICT[t]};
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
/* v1.24.0 RYU 2026-12-01: note meanings that must follow the sentence */
Object.assign(NSENSE,{"цаг":[[/칠해/,"하양(цагаан)"]],"сар":[[/차강사르|설날/,"설날(цагаан сар)"],[/사라/,"사라(이름)"]],"сурах":[[/활쏘기/,"활(сур)"]],"унтах":[[/불 끄|불을 끄|불 꺼|끄/,"끄다(унтраах)"]],"машин":[[/아주 잘/,"아주(маш)"]],"тариа":[[/심어|씨앗/,"심다"]],"шинэ":[[/싱싱/,"싱싱한"]],"жижиг":[[/잘게/,"잘게"]],"том":[[/크게/,"크게"]]});
/* v1.40.0 RYU 2026-12-03: words for a sentence that would otherwise have no ※ note (pattern and letter lessons); only used then, so other notes stay as they were. word: [meaning, reading] */
const NEXTRA={"маань": ["제, 우리의", "마앙"], "жолооч": ["운전기사", "졸러치"], "би": ["나, 저", "비"], "ирсэн": ["왔어요", "이르승"], "чихэр": ["설탕, 사탕", "치헤르"], "хэрэггүй": ["필요 없어요", "헤렉귀"], "кино": ["영화", "키노"], "үзье": ["봐요 (봅시다)", "우지"], "фото": ["사진", "포토"], "авъя": ["찍어요 (찍읍시다)", "아위"], "монголд": ["몽골에", "멍걸드"], "хүн": ["사람", "훙"], "хот": ["도시", "헛"], "улаанбаатар": ["울란바토르", "올랑바타르"], "нийслэл": ["수도", "니슬렐"], "энэ": ["이, 이것", "엔"], "сайхан": ["좋다, 멋지다", "사이항"], "миний": ["나의", "미니"], "цүнх": ["가방", "충흐"], "яв": ["가", "야우"], "тэр": ["그, 그 사람", "테르"], "ирээгүй": ["안 왔어요", "이레귀"], "солонгосоос": ["한국에서", "설렁거서스"], "ирнэ": ["올 거예요", "이르느"], "энд": ["여기", "엔드"], "бичнэ үү": ["써 주세요", "비치느 우"], "сууж": ["앉아서", "소찌"], "амьдардаг": ["살아요", "암다르닥"], "улаанбаатарт": ["울란바토르에", "올랑바타르트"], "номыг": ["책을", "너믹"], "уншаарай": ["읽어 보세요", "온샤래"], "монголын": ["몽골의", "멍걸링"], "автобусаар": ["버스로", "아우토보사르"], "явна": ["가요", "야운"], "монголоор": ["몽골어로", "멍걸러르"], "ярья": ["말해요 (말합시다)", "야리"], "бас": ["또한, ~도", "바스"], "тэгээд": ["그래서", "테게드"], "яасан бэ": ["어떻게 됐어요?", "야상 베"]};
