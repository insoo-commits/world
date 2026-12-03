/* Language pack: Bengali (벵골어, বাংলা), SpeakWorld's own pack (tools/bn/build.js). */
/* Bengali-only rules, loaded before app.js (classic scripts share top-level names). */
/* Bengali is written with spaces between words: no repeat mark, no tones; the word finders below work on whole words */
function rep(t){return t}
/* v1.24.0 RYU 2026-12-01: words with two meanings show the one THIS sentence uses (NSENSE rules read the Korean line, b = text before the word, a = after, lo = whole line) */
const NSENSE={};const nmean=(t,lo,ko)=>{const r=NSENSE[t];if(r&&ko!==undefined){const i=lo.indexOf(t),b=i<0?"":lo.slice(0,i),a=i<0?"":lo.slice(i+t.length);for(const [f,m] of r){if(typeof f==="function"?f(ko,b,a,lo):f.test(ko))return m}}return NDICT[t]};
/* endings that stick to a word: -টা -টি -টো -কে -র -এর -ের -য় -তে -ে -ও -ই -গুলো -দের -রা -এরা (ছাতাটা, বাড়িতে, বাচ্চাদের) */
const BN_SUF=["গুলোকে","গুলো","দেরকে","দের","এরা","টাকে","টার","টাই","টাও","টা","টিকে","টির","টি","টো","কে","তেই","তে","এর","ের","রা","র","য়","ে","ও","ই"];
const bnBase=x=>{if(NDICT[x]!==undefined)return x;for(const s of BN_SUF)if(x.length>s.length+1&&x.endsWith(s)){const y=x.slice(0,-s.length);if(NDICT[y]!==undefined)return y}return null};
/* ※ notes: the known words of a sentence, longest phrase first (up to 4 words), then each word without its ending */
function LWORDS(lo,w,seen,out){const hw=(w||"").replace(/[।?!,…]/g,"").replace(/\s+/g," ").trim();const hws=new Set(hw.split(" "));
  const ws=lo.match(/[ঀ-ৣ০-৿‌‍]+/g)||[];
  for(let i=0;i<ws.length;){let hit=null,len=1;for(let L=Math.min(4,ws.length-i);L>=1;L--){const t=ws.slice(i,i+L).join(" ");const b=L===1?bnBase(t):(NDICT[t]!==undefined?t:null);if(b){hit=b;len=L;break}}
    i+=len;if(!hit||len===ws.length||seen.has(hit)||hit===hw||(len===1&&hws.has(hit))||(hw&&hw.includes(" ")&&hw.includes(hit)))continue;seen.add(hit);out.push(hit)}}
/* the headword in an example: the whole word, or the word with an ending, or a verb by its stem (করা: করি, করেন) */
const LHL=(text,w)=>{const e=esc(text);if(!w)return e;const k=esc(w.replace(/[।?!…]/g,"").replace(/\s+/g," ").trim());if(!k)return e;
  const q=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),B="(^|[^\\u0980-\\u09FF])";
  let m=new RegExp(B+"("+q(k)+"[\\u0980-\\u09E3\\u09F0-\\u09FF]*)").exec(e);
  if(!m){const st=/^(.*?)(ওয়া|ানো|া)$/.exec(k);if(st&&st[1]&&!st[1].includes(" "))m=new RegExp(B+"("+q(st[1])+"[\\u0980-\\u09E3\\u09F0-\\u09FF]*)").exec(e)}
  if(!m)return e;const i=m.index+m[1].length;return e.slice(0,i)+"<mark>"+m[2]+"</mark>"+e.slice(i+m[2].length)};
/* v1.24.0 RYU 2026-12-01: note meanings that must follow the sentence */
Object.assign(NSENSE,{"দিন":[[k=>/날|하루|오랜만|며칠|사흘/.test(k)&&!/주세요|줘|주실|해 주|드려/.test(k),"날·하루"]],"কাল":[[/어제/,"어제·내일(কাল)"]],"খান":[[/마셔|마시/,"마시다·드세요"]],"গরম":[[/뜨거|따뜻/,"뜨거운·따뜻한"]],"ব্যথা":[[/통증|다쳤/,"통증"]],"কাজ":[[/안 돼/,"작동(하다)"]],"মজা":[[/재미/,"재미"]],"লাল":[[/갈색/,"갈색(লাল)"]],"টেবিল":[[/탁자/,"탁자"]],"দেবেন":[[/넣지|넣어/,"넣다"]],"ছোট":[[/막내|동생/,"어린·막내"]],"খালা":[[/이모/,"이모"]],"খোলা":[[/여는/,"열다"]]});
/* v1.40.0 RYU 2026-12-03: words for a sentence that would otherwise have no ※ note (pattern and letter lessons); only used then, so other notes stay as they were. word: [meaning, reading] */
const NEXTRA={"দিকে": ["쪽으로", "디께"], "যান": ["가세요", "잔"], "এই": ["이", "에이"], "সুন্দর": ["예쁜, 아름다운", "순도르"], "পাঞ্জাবি": ["판자비 (남자 전통 윗옷)", "빤자비"], "পরব": ["입을 거예요", "뽀롭"], "সময়": ["시간", "쇼모이"], "নেই": ["없어요", "네이"], "আকাশে": ["하늘에", "아까셰"], "চাঁদ": ["달", "짠드"], "ক্ষমা": ["용서", "콕마"], "করবেন": ["해 주세요", "꼬르벤"], "তার": ["그 사람의", "따르"], "অনেক": ["많이", "오넥"], "জ্ঞান": ["지식", "갼"], "খুব": ["아주", "쿱"], "আমি": ["나, 저", "아미"], "প্রথম": ["처음", "쁘로톰"], "এসেছি": ["왔어요", "에셰치"], "জন": ["명 (사람 세는 말)", "존"], "তলা": ["층", "똘라"], "বাংলা": ["벵골어", "방라"], "শিখি": ["배워요", "시키"], "ঢাকায়": ["다카에", "다까이"], "থাকি": ["살아요", "타끼"], "কোরিয়ান": ["한국 사람", "꼬리안"], "কোনো": ["아무", "꼬노"], "সমস্যা": ["문제", "쇼모샤"], "সে": ["그, 그녀", "셰"], "খায়": ["먹어요", "카이"], "উনি": ["그분", "우니"], "অফিসে": ["사무실에", "오피셰"], "রোজ": ["매일", "로즈"], "হাঁটি": ["걸어요", "한띠"], "খাচ্ছি": ["먹고 있어요", "카찌"], "আসছি": ["가고 있어요 (오고 있어요)", "아시치"], "খেয়েছি": ["먹었어요", "케예치"], "পৌঁছেছি": ["도착했어요", "뽀우체치"], "আপনি": ["당신 (높임)", "압니"], "কি": ["~까? (묻는 말)", "끼"], "খেয়েছেন": ["드셨어요", "케예첸"], "ওনাকে": ["그분께", "오나께"], "বললাম": ["말했어요", "볼람"], "এখনো": ["아직", "에코노"], "খাইনি": ["안 먹었어요", "카이니"], "দেখিনি": ["못 봤어요", "데키니"], "খাবেন": ["드실래요", "카벤"], "চলুন": ["갑시다", "졸룬"], "যাই": ["가요", "자이"]};
