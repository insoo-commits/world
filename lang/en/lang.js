/* Language pack: English (영어), SpeakWorld's own pack (tools/en/build.js). */
/* English-only rules, loaded before app.js (classic scripts share top-level names). */
/* English is written in Latin letters: no repeat mark, no tones, no letter-run wrapping.
   Words change their endings a little (work: works, worked, working; city: cities) and some change all over (go: went),
   so the word finders below also match a word by its base form (the same idea as hasForm in tools/en/build.js). */
function rep(t){return t}
const nmean=(t,lo,ko)=>NDICT[t];
const EN_W=/[a-z]+(?:'[a-z]+)?/g;
const EN_IRR={went:"go",taught:"teach",lent:"lend",bit:"bite",goes:"go",gone:"go",ate:"eat",had:"have",has:"have",saw:"see",came:"come",took:"take",got:"get",bought:"buy",slept:"sleep",lost:"lose",gave:"give",
  made:"make",did:"do",does:"do",said:"say",told:"tell",spoke:"speak",brought:"bring",found:"find",left:"leave",held:"hold",fell:"fall",paid:"pay",felt:"feel",met:"meet",
  children:"child",kids:"kid",men:"man",women:"woman",people:"person",better:"good",best:"good",bigger:"big",was:"be",were:"be",is:"be",are:"be",am:"be"};
/* the base forms a sentence word may come from: itself, its irregular base, and the word without -s/-es/-ies/-ed/-ing/-'s */
const enBases=w=>{w=String(w).toLowerCase().replace(/’/g,"'");const o=[w];if(EN_IRR[w])o.push(EN_IRR[w]);const s=w.replace(/'s$/,"");if(s!==w)o.push(s);
  if(/ies$/.test(s))o.push(s.slice(0,-3)+"y");if(/es$/.test(s))o.push(s.slice(0,-2));if(/s$/.test(s)&&!/ss$/.test(s))o.push(s.slice(0,-1));
  if(/ied$/.test(s))o.push(s.slice(0,-3)+"y");if(/ed$/.test(s)){o.push(s.slice(0,-2),s.slice(0,-1));if(/(.)\1ed$/.test(s))o.push(s.slice(0,-3))}
  if(/ing$/.test(s)&&s.length>5){o.push(s.slice(0,-3),s.slice(0,-3)+"e");if(/(.)\1ing$/.test(s))o.push(s.slice(0,-4))}return o};
const enBase=x=>{for(const b of enBases(x))if(NDICT[b]!==undefined)return b;return null};
/* ※ notes: the known words of a sentence, longest phrase first (up to 4 words), then each word by its base form */
function LWORDS(lo,w,seen,out){const hw=(w||"").replace(/[?!.,…]/g,"").replace(/\s+/g," ").trim().toLowerCase();const hws=new Set(hw.split(" "));
  const ws=(lo.toLowerCase().replace(/’/g,"'").match(EN_W)||[]);
  for(let i=0;i<ws.length;){let hit=null,len=1;for(let L=Math.min(4,ws.length-i);L>=1;L--){const t=ws.slice(i,i+L).join(" ");const b=L===1?enBase(t):(NDICT[t]!==undefined?t:null);if(b){hit=b;len=L;break}}
    i+=len;if(!hit||len===ws.length&&ws.length>1||seen.has(hit)||hit===hw||(len===1&&hws.has(hit))||(hw&&hw.includes(" ")&&hw.includes(hit)))continue;seen.add(hit);out.push(hit)}}
/* the headword in an example: the whole phrase, else each word of it in any of its forms (work: worked; go: went) */
const LHL=(text,w)=>{const e=esc(text);if(!w)return e;const ps=w.split(/\s*(?:·|…)\s*/).map(x=>x.replace(/[?!.,]/g,"").trim()).filter(Boolean);let o=e;
  const L="a-zA-Z'’",q=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),B="(^|[^"+L+"])",A="(?!["+L+"])";
  const forms=x=>{x=x.toLowerCase();const f=[x];for(const k in EN_IRR)if(EN_IRR[k]===x)f.push(k);const st=x.replace(/e$/,"").replace(/y$/,"i");f.push(st+"[a-z]{0,4}");return f};
  for(const p of ps){let m=new RegExp(B+"("+q(esc(p))+")"+A,"i").exec(o);
    if(!m&&!/^-/.test(p)){const parts=p.split(/\s+/);if(parts.length===1){m=new RegExp(B+"("+forms(p).map(f=>f.includes("[")?q(f.split("[")[0])+"[a-z]{0,4}":q(f)).join("|")+")"+A,"i").exec(o)}
      else{for(const x of parts){if(x.length<3)continue;const r=new RegExp(B+"("+forms(x).map(f=>f.includes("[")?q(f.split("[")[0])+"[a-z]{0,4}":q(f)).join("|")+")"+A,"i").exec(o);if(r){const i=r.index+r[1].length;o=o.slice(0,i)+"<mark>"+r[2]+"</mark>"+o.slice(i+r[2].length)}}continue}}
    if(!m)continue;const i=m.index+m[1].length;o=o.slice(0,i)+"<mark>"+m[2]+"</mark>"+o.slice(i+m[2].length)}
  return o};
/* v1.40.0 RYU 2026-12-03: words for a sentence that would otherwise have no ※ note (pattern and letter lessons); only used then, so other notes stay as they were. word: [meaning, reading] */
const NEXTRA={"start": ["시작하다", "스타트"], "eight": ["8, 여덟", "에잇"], "sharp": ["정각에", "샤프"], "swim": ["수영하다", "스윔"], "water": ["물", "워터"], "deep": ["깊은", "딥"], "too much": ["너무 많이", "투 머치"], "party": ["파티", "파티"], "didn't": ["~하지 않았다", "디든트"], "time": ["시간", "타임"], "wear": ["쓰다, 입다", "웨어"], "helmet": ["헬멧", "헬밋"], "motorbike": ["오토바이", "모터바이크"], "ate": ["먹었다 (eat)", "에잇"], "apple": ["사과", "애플"], "touch": ["만지다", "터치"], "wire": ["전선", "와이어"], "drink": ["마시다", "드링크"], "tap water": ["수돗물", "탭 워터"], "market": ["시장", "마켓"], "hotel": ["호텔", "호텔"]};
