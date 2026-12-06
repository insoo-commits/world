/* word spacing segmenter (mockup): ICU word pieces + dictionary words (headwords + ※ note words that are single words, not phrases) */
function makeSeg(code,DATA,NDICT,JOIN){
  const RX={lo:/[຀-໿]/,th:/[฀-๿]/,km:/[ក-៿᧠-᧿]/}[code];
  const D=new Set();const one=g=>{g=String(g||'').split(/[;·(,]/)[0].trim();return g&&!/\s/.test(g)};
  for(const k in NDICT)if(!/\s/.test(k)&&one(NDICT[k]))D.add(k);
  for(const k in DATA.B)for(const w of DATA.B[k].w)if(!/\s/.test(w[0])&&one(w[3]))D.add(w[0].replace(/[ໆๆ]/g,''));
  const J=new Set(JOIN||[]);for(const w of J)D.add(w);
  let mx=0;for(const w of D)mx=Math.max(mx,w.length);
  const S=new Intl.Segmenter(code,{granularity:'word'});
  /* split one run of script letters */
  const run=(t)=>{const n=t.length,ic=new Map();let p=0;for(const s of S.segment(t)){ic.set(p,s.segment.length);p+=s.segment.length}
    const best=new Array(n+1).fill(null);best[n]={c:0,p:[]};
    for(let i=n-1;i>=0;i--){let b=null;const tr=(len,cost)=>{const nx=best[i+len];if(!nx)return;const c=nx.c+cost;if(!b||c<b.c-1e-9)b={c,p:[t.substr(i,len)].concat(nx.p)}};
      for(let l=Math.min(mx,n-i);l>=2;l--){const w=t.substr(i,l);if(J.has(w))tr(l,.5);else if(D.has(w))tr(l,1)}
      if(ic.has(i)){const l=ic.get(i);tr(l,D.has(t.substr(i,l))?1:2.1)}
      if(!b)tr(1,3);best[i]=b}
    return best[0].p};
  /* whole sentence -> pieces; existing spaces stay; punctuation, numbers and ໆ/ๆ stick to the word before */
  const f=function(s){const out=[];const re=new RegExp(RX.source.replace(']','\\u200b]')+'+','g');let last=0,m;const rr=new RegExp('['+RX.source.slice(1,-1)+']+','g');
    while((m=rr.exec(s))){if(m.index>last)out.push({t:s.slice(last,m.index),o:1});for(const w of run(m[0]))out.push({t:w});last=m.index+m[0].length}
    if(last<s.length)out.push({t:s.slice(last),o:1});
    /* merge: repeat marks into previous word */
    const r=[];for(const x of out){if(r.length&&!r[r.length-1].o&&!x.o&&/^[ໆๆៗ]/.test(x.t)){r[r.length-1].t+=x.t;continue}r.push(x)}
    return r};f.unk=w=>!D.has(w);return f}
if(typeof module!=='undefined')module.exports=makeSeg;
