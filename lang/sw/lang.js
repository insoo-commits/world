/* Language pack: Swahili (스와힐리어, Kiswahili), from SWAHILI Lang v1.32 (insoo-commits/swahili-app), made by tools/sw/split.js. */
/* Swahili-only rules, loaded before app.js (classic scripts share top-level names). */
/* Swahili is written in Latin letters: no repeat mark, no tone marks (no tones), no letter-run wrapping */
function rep(t){return t}
const nmean=(t,lo,ko)=>NDICT[t];
/* ※ notes: the known words of a sentence (SWAHILI Lang notesOf); app.js notesOf calls this instead of its Lao/Thai splitter */
function LWORDS(lo,w,seen,out){const hw=(w||"").replace(/[…?!]/g,"").trim().toLowerCase().replace(/’/g,"'");const hws=new Set(hw.split(/\s+/));
  const ws=(lo.toLowerCase().replace(/’/g,"'").match(/[a-z][a-z'\-]*/g)||[]).map(x=>x.replace(/[-']+$/,""));
  for(let i=0;i<ws.length;){let hit=null,len=1;for(let L=Math.min(4,ws.length-i);L>=1;L--){const t=ws.slice(i,i+L).join(" ");if(NDICT[t]!==undefined){hit=t;len=L;break}}
    i+=len;if(!hit||seen.has(hit)||hit===hw||(len===1&&hws.has(hit))||(hw.length>3&&hit.length>3&&hw.includes(hit)&&hit.includes(" ")))continue;seen.add(hit);out.push(hit)}}
/* the headword in an example: whole words, any case; a ku- verb also finds its conjugated form (SWAHILI Lang hl) */
const LHL=(text,w)=>{const e=esc(text);if(!w)return e;const k=esc(w.replace(/[…?!]/g,"").trim());if(!k)return e;const re=new RegExp("(^|[^A-Za-z'’])("+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")(?![A-Za-z])","i");let m=re.exec(e);if(!m){const hw0=w.replace(/[…?!]/g,"").trim().toLowerCase();if(/^kw?[a-z]/.test(hw0)&&!hw0.includes(" ")){const st=hw0.replace(/^kw?u?/,"").replace(/[aeiou]$/,"");if(st.length>=2){const r2=new RegExp("(^|[^A-Za-z'’])([A-Za-z'’]*"+st+"[a-z]*)(?![A-Za-z])","i");m=r2.exec(e)}}}if(!m)return e;const i=m.index+m[1].length;return e.slice(0,i)+"<mark>"+m[2]+"</mark>"+e.slice(i+m[2].length)};
/* SWAHILI Lang v1.8 moved bundles (IDMAP1, P4-F): moves saved progress once (sw-idv), same as SWAHILI Lang did */
function LMIGRATE(store){let known=store.get("sw-known",{});const saved=store.get("sw-sel",{});/* v1.8: 동사짝·예절 (P4-F) bundles moved; learned marks and the last place follow */const IDMAP1={"4-06-01":"4-05-12","4-06-02":"4-05-13","4-06-03":"6-03-06","4-06-04":"6-03-07","4-06-05":"6-03-08","6-03-06":"6-03-09","4-06-06":"1-01-08","4-06-07":"1-01-09"};if(store.get("sw-idv",0)<1){const k2={};for(const k in known){const m=/^(\d-\d{2}-\d{2})::/.exec(k);k2[m&&IDMAP1[m[1]]?IDMAP1[m[1]]+k.slice(m[1].length):k]=known[k]}known=k2;store.set("sw-known",known);const SB={"4-05":"P4-A","6-03":"P2-C","1-01":"P5-K"};const cb=saved.bun&&saved.bun["P4-F"],cn=cb&&IDMAP1[cb];if(saved.bun){const nb={};for(const k in saved.bun){const v=saved.bun[k],n=IDMAP1[v];if(!n){nb[k]=v;continue}nb[SB[n.slice(0,4)]]=n}saved.bun=nb}if(saved.sub==="P4-F"){saved.sub=cn?SB[cn.slice(0,4)]:"P4-A";saved.part=saved.sub.slice(0,2)}if(saved.lastSub&&saved.lastSub.P4==="P4-F")saved.lastSub.P4="P4-A";store.set("sw-sel",saved);store.set("sw-idv",1)}
return {known,saved}}
