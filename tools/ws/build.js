/* 단어 띄우기 (RYU 2026-12-06): pre-split every example sentence of lo/th/km into words, so every device shows the same gaps.
   node tools/ws/build.js  →  lang/<code>/ws.js  (WSV = word list, WSX = runs the app's word-list split gets wrong)
   Split = Intl.Segmenter pieces + headwords + ※ note words (single-word glosses) + tools/ws/join-<code>.txt (always together). */
const fs=require('fs'),vm=require('vm'),path=require('path');const R=path.join(__dirname,'..','..');const makeSeg=require('./seg.js');
const RXS={lo:'຀-໿',th:'฀-๿',km:'ក-៿᧠-᧿'};
const load=c=>{const x={window:{},console};vm.createContext(x);for(const f of ['config.js','data.js','lang.js'])try{vm.runInContext(fs.readFileSync(`${R}/lang/${c}/${f}`,'utf8').replace(/(^|\n)(const|let) /g,'$1var '),x)}catch(e){}return x};
/* the same split the app does at run time (app.js wsRun): fewest words from WSV, a lone letter costs 5 */
const dp=(t,V,mx)=>{const n=t.length,b=new Array(n+1).fill(null);b[n]={c:0,p:[]};for(let i=n-1;i>=0;i--){let r=null;for(let l=Math.min(mx,n-i);l>=1;l--){const s=t.substr(i,l);const c=V.has(s)?1:l===1?5:-1;if(c<0)continue;const nx=b[i+l];if(nx&&(!r||nx.c+c<r.c))r={c:nx.c+c,p:[s].concat(nx.p)}}b[i]=r}return b[0].p};
const sentences=x=>{const out=[];for(const k in x.DATA.B)for(const w of x.DATA.B[k].w){for(const e of w[4]||[])out.push(e[0])}
  /* dialogue / listening lines too, when a pack has them */
  if(x.DATA.D)for(const k in x.DATA.D)for(const l of x.DATA.D[k]||[])if(Array.isArray(l)&&typeof l[1]==='string')out.push(l[1]);return out};
for(const c of (process.argv[2]?[process.argv[2]]:['lo','th','km'])){
  const x=load(c);const J=fs.readFileSync(`${__dirname}/join-${c}.txt`,'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&!s.startsWith('#'));
  const sg=makeSeg(c,x.DATA,x.NDICT||{},J);const runs=new Map();
  for(const s of sentences(x)){let cur=[];const fl=()=>{if(cur.length>1)runs.set(cur.join(''),cur.slice());cur=[]};for(const p of sg(s)){if(p.o)fl();else cur.push(p.t)}fl()}
  const V=new Set();for(const ps of runs.values())for(const p of ps)V.add(p);let mx=0;for(const v of V)mx=Math.max(mx,v.length);
  const X={};for(const [r,ps] of runs){if(dp(r,V,mx).join('|')!==ps.join('|'))X[r]=ps.join('|')}
  const js=`/* 단어 띄우기 word list for ${c} — made by tools/ws/build.js, don't edit by hand (fix tools/ws/join-${c}.txt and rebuild) */\nwindow.WSV=${JSON.stringify([...V].sort().join('|'))};\nwindow.WSX=${JSON.stringify(X)};\n`;
  fs.writeFileSync(`${R}/lang/${c}/ws.js`,js);console.log(c,'runs',runs.size,'words',V.size,'fixes',Object.keys(X).length,'bytes',Buffer.byteLength(js))}
