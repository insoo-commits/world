/* Language pack: Khmer (크메르어, ភាសាខ្មែរ), from KHMER Lang v2.33 (insoo-commits/khmer-app), made by tools/km/split.js. */
/* Khmer-only rules, loaded before app.js (classic scripts share top-level names). */
/* Khmer: words are not spaced, letters stack (like Lao): app.js splits the letter runs itself with config chars/nostart/marks/lead. No tones. */
function rep(t){if(!t||t.indexOf("ៗ")<0)return t;
  /* ៗ repeats the word just before it: the shortest known word that ends right there */
  if(!rep.W){rep.W=new Set();try{for(const k in DATA.B)for(const w of DATA.B[k].w)if(!/\s/.test(w[0]))rep.W.add(w[0].replace(/ៗ/g,""));for(const k in NDICT)rep.W.add(k)}catch(e){}}
  return t.replace(/([ក-៓]+)\s*ៗ/g,(m,pre)=>{let b="";for(let n=2;n<=Math.min(pre.length,16);n++){const x=pre.slice(-n);if(rep.W.has(x)&&!/^[ា-៓]/.test(x)&&!/្$/.test(pre.slice(0,-n))){b=x;break}}return pre+" "+(b||pre)})}
/* v1.24.0 RYU 2026-12-01: words with two meanings show the one THIS sentence uses (NSENSE rules read the Korean line, b = text before the word, a = after) */
const NSENSE={};const nmean=(t,lo,ko)=>{const r=NSENSE[t];if(r&&ko!==undefined){const i=lo.indexOf(t),b=i<0?"":lo.slice(0,i),a=i<0?"":lo.slice(i+t.length);for(const [f,m] of r){if(typeof f==="function"?f(ko,b,a,lo):f.test(ko))return m}}return NDICT[t]};
/* KHMER Lang moved bundles (짝말비교 2- -> 4-, 발음구별 3- -> 5-): moves saved progress once (khm-idv), same as KHMER Lang did */
function LMIGRATE(store){let known=store.get("khm-known",{});const saved=store.get("khm-sel",{});if(store.get("khm-idv",0)<2){const mp={P4:["2-","4-"],P1:["3-","5-"]};if(saved.bun)for(const k in saved.bun){const m=mp[k.slice(0,2)],v=String(saved.bun[k]);if(m&&v.indexOf(m[0])===0)saved.bun[k]=m[1]+v.slice(2)}store.set("khm-idv",2)}
return {known,saved}}
/* v1.24.0 sense rules + whole words (សាប៊ូកក់សក់ 샴푸: កក់ is 감다 there, not 예약하다) */
Object.assign(NSENSE,{"កក់":[[/(샴푸|머리를 감|머리 감)/,"(머리를) 감다"]],"ថ្នាំ":[[/(페인트|칠)/,"페인트"]],"លើក":[[/(처음|번째)/,"~번(째)"]],"ពាក់":[[/입/,"입다·쓰다"]],
"ត្រជាក់":[[/(추워|춥|차갑|차가운)/,"춥다·차갑다"]],"ចាន":[[/그릇/,"그릇·접시"]],"បង":[[/(여기요|저기요)/,"저기요(부를 때)"]],"ពូ":[[/아저씨/,"아저씨"]]});
Object.assign(NDICT,{"សាប៊ូកក់សក់":"샴푸","សាកលវិទ្យាល័យ":"대학교","ផ្សារធំថ្មី":"프싸톰트마이(중앙시장)","ឥតគិតថ្លៃ":"무료","ទឹកក្រូច":"오렌지 주스"});
if(typeof NRD!=="undefined")Object.assign(NRD,{"សាប៊ូកក់សក់":"싸부 꺽 썩","សាកលវិទ្យាល័យ":"싸꼴위테알라이","ផ្សារធំថ្មី":"프싸 톰 트마이","ឥតគិតថ្លៃ":"엇 끋 틀라이","ទឹកក្រូច":"뜩 끄로잇"});
