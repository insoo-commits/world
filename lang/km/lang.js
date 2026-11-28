/* Language pack: Khmer (크메르어, ភាសាខ្មែរ), from KHMER Lang v2.33 (insoo-commits/khmer-app), made by tools/km/split.js. */
/* Khmer-only rules, loaded before app.js (classic scripts share top-level names). */
/* Khmer: words are not spaced, letters stack (like Lao): app.js splits the letter runs itself with config chars/nostart/marks/lead. No tones. */
function rep(t){if(!t||t.indexOf("ៗ")<0)return t;
  /* ៗ repeats the word just before it: the shortest known word that ends right there */
  if(!rep.W){rep.W=new Set();try{for(const k in DATA.B)for(const w of DATA.B[k].w)if(!/\s/.test(w[0]))rep.W.add(w[0].replace(/ៗ/g,""));for(const k in NDICT)rep.W.add(k)}catch(e){}}
  return t.replace(/([ក-៓]+)\s*ៗ/g,(m,pre)=>{let b="";for(let n=2;n<=Math.min(pre.length,16);n++){const x=pre.slice(-n);if(rep.W.has(x)&&!/^[ា-៓]/.test(x)&&!/្$/.test(pre.slice(0,-n))){b=x;break}}return pre+" "+(b||pre)})}
const nmean=(t,lo,ko)=>NDICT[t];
/* KHMER Lang moved bundles (짝말비교 2- -> 4-, 발음구별 3- -> 5-): moves saved progress once (khm-idv), same as KHMER Lang did */
function LMIGRATE(store){let known=store.get("khm-known",{});const saved=store.get("khm-sel",{});if(store.get("khm-idv",0)<2){const mp={P4:["2-","4-"],P1:["3-","5-"]};if(saved.bun)for(const k in saved.bun){const m=mp[k.slice(0,2)],v=String(saved.bun[k]);if(m&&v.indexOf(m[0])===0)saved.bun[k]=m[1]+v.slice(2)}store.set("khm-idv",2)}
return {known,saved}}
