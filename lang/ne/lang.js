/* Language pack: Nepali (네팔어, नेपाली), SpeakWorld's own pack (tools/ne/build.js). */
/* Nepali-only rules, loaded before app.js (classic scripts share top-level names). */
/* Nepali is written with spaces between words: no repeat mark, no tones; the word finders below work on whole words */
function rep(t){return t}
/* v1.24.0 RYU 2026-12-01: words with two meanings show the one THIS sentence uses (NSENSE rules read the Korean line, b = text before the word, a = after, lo = whole line) */
const NSENSE={};const nmean=(t,lo,ko)=>{const r=NSENSE[t];if(r&&ko!==undefined){const i=lo.indexOf(t),b=i<0?"":lo.slice(0,i),a=i<0?"":lo.slice(i+t.length);for(const [f,m] of r){if(typeof f==="function"?f(ko,b,a,lo):f.test(ko))return m}}return NDICT[t]};
/* endings that stick to a word: -हरू -लाई -को -का -की -मा -बाट -ले -सँग -सम्म -भन्दा -तिर -पनि -नै -ई (घरमा, साथीहरूसँग, उहाँलाई) */
const NE_SUF=["हरूलाई","हरूसँग","हरूको","हरूका","हरूमा","हरूले","हरू","लाई","सँगै","सँग","सम्म","भन्दा","बाट","देखि","भित्र","तिर","पनि","को","का","की","मा","ले","नै","ई","ै"];
const neBase=x=>{if(NDICT[x]!==undefined)return x;for(const s of NE_SUF)if(x.length>s.length+1&&x.endsWith(s)){const y=x.slice(0,-s.length);if(NDICT[y]!==undefined)return y}return null};
/* ※ notes: the known words of a sentence, longest phrase first (up to 4 words), then each word without its ending */
function LWORDS(lo,w,seen,out){const hw=(w||"").replace(/[।?!,…]/g,"").replace(/\s+/g," ").trim();const hws=new Set(hw.split(" "));
  const ws=lo.match(/[ऀ-ॣ०-ॿ‌‍]+/g)||[];
  for(let i=0;i<ws.length;){let hit=null,len=1;for(let L=Math.min(4,ws.length-i);L>=1;L--){const t=ws.slice(i,i+L).join(" ");const b=L===1?neBase(t):(NDICT[t]!==undefined?t:null);if(b){hit=b;len=L;break}}
    i+=len;if(!hit||len===ws.length||seen.has(hit)||hit===hw||(len===1&&hws.has(hit))||(hw&&hw.includes(" ")&&hw.includes(hit)))continue;seen.add(hit);out.push(hit)}}
/* the headword in an example: the whole word, or the word with an ending, or a verb by its stem (गर्नु: गर्छु, गरेँ; खानुहोस्: खाना) */
const LHL=(text,w)=>{const e=esc(text);if(!w)return e;const k=esc(w.replace(/[।?!…]/g,"").replace(/\s+/g," ").trim());if(!k)return e;
  const q=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),B="(^|[^\\u0900-\\u097F])";
  let m=new RegExp(B+"("+q(k)+"[\\u0900-\\u0963\\u0970-\\u097F]*)").exec(e);
  if(!m){const st=/^(.*?)्?(नु|नुहोस्|नुहुन्छ|छु|छ)$/.exec(k);if(st&&st[1]&&st[1].length>1&&!st[1].includes(" "))m=new RegExp(B+"("+q(st[1].replace(/्$/,""))+"[\\u0900-\\u0963\\u0970-\\u097F]*)").exec(e)}
  if(!m)return e;const i=m.index+m[1].length;return e.slice(0,i)+"<mark>"+m[2]+"</mark>"+e.slice(i+m[2].length)};
/* v1.24.0 RYU 2026-12-01: note meanings that must follow the sentence */
Object.assign(NSENSE,{"पानी":[[/비/,"비(पानी)"]],"बस्नुहोस्":[[/줄을 서/,"서다·있다"]],"तरकारी":[[/채소/,"채소"]],"रातो":[[/갈색/,"갈색(रातो)"]],"प्याज":[[/파는|파를/,"파·양파"]],"गर्मी":[[/여름/,"여름"]],"जाडो":[[/겨울/,"겨울"]],"बिरामी":[[/진료|환자/,"환자"]],"मीठो":[[/달/,"달다"]],"ढिलो":[[/느려/,"느리다"]]});
/* v1.40.0 RYU 2026-12-03: words for a sentence that would otherwise have no ※ note (pattern and letter lessons); only used then, so other notes stay as they were. word: [meaning, reading] */
const NEXTRA={"अब": ["이제", "어브"], "जाऔँ": ["가요 (갑시다)", "자웅"], "ईश्वरले": ["신께서", "이스워를레"], "रक्षा": ["보호, 지킴", "럭샤"], "गरून्": ["~하시길", "거룬"], "ए": ["저기요", "에"], "सुन्नुहोस्": ["들어 보세요", "순누호스"], "खाना": ["밥, 음식", "카나"], "खानुभयो": ["드셨어요", "카누버요"], "अङ्ग्रेजी": ["영어", "앙그레지"], "आउँछ": ["할 줄 알아요", "아운처"], "मलाई": ["나에게", "멀라이"], "थाहा": ["앎", "타하"], "छैन": ["없어요, 아니에요", "차이너"], "म": ["나, 저", "머"], "हुँ": ["~이에요", "훙"], "साथीसंग": ["친구와 함께", "사티성"], "जान्छु": ["가요", "잔추"], "क्षमा": ["용서", "첨마"], "गर्नुहोस्": ["해 주세요", "거르누호스"], "किलो": ["킬로", "낄로"], "दिन": ["날, 일", "딘"], "जना": ["명 (사람 세는 말)", "저나"], "तला": ["층", "털라"], "नेपाली": ["네팔어, 네팔 사람", "네빨리"], "सिक्छु": ["배워요", "식추"], "काठमाडौंमा": ["카트만두에", "까트만다운마"], "बस्छु": ["살아요", "버스추"], "कोरियाली": ["한국 사람", "꼬리얄리"], "समय": ["시간", "서머이"], "केही": ["아무", "께히"], "समस्या": ["문제", "서머스야"], "चिन्ता": ["걱정", "찐따"], "नगर्नुहोस्": ["하지 마세요", "너거르누호스"], "खाँदै छु": ["먹고 있어요", "칸다이 추"], "कोरियाबाट": ["한국에서", "꼬리야밧"], "आएको": ["온", "아에꼬"], "मैले": ["내가", "마일레"], "खाएको छैन": ["안 먹었어요", "카에꼬 차이너"], "राम्ररी": ["잘", "람러리"], "सुत्नुभयो": ["주무셨어요", "숫누버요"], "आएँ": ["왔어요", "아엥"], "बोल्न": ["말하기", "볼너"], "सक्छु": ["할 수 있어요", "석추"], "नेपाल": ["네팔", "네빨"], "मन पर्छ": ["좋아요", "먼 뻐르처"]};
