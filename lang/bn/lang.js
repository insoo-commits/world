/* Language pack: Bengali (벵골어, বাংলা), SpeakWorld's own pack (tools/bn/build.js). */
/* Bengali-only rules, loaded before app.js (classic scripts share top-level names). */
/* Bengali is written with spaces between words: no repeat mark, no tones; the word finders below work on whole words */
function rep(t){return t}
const nmean=(t,lo,ko)=>NDICT[t];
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
