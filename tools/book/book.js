// SpeakWorld 교재 PDF: node tools/book/book.js <언어> [--out 폴더] [--all] [--only P5-K,P5-J]
// 소분류 하나 = 책 한 권(표지·차례, 묶음마다 앱으로 가는 QR, 확인 문제 답은 거꾸로). lang/<언어>/data.js를 그대로 읽습니다(나라 안내 P8·도움말 PH 제외).
// 결과: <폴더>/<언어>/<소분류>.pdf 와 색인 <폴더>/<언어>.json {subs:{<소분류>:{p 쪽수,kb,h 내용 지문,s [묶음 시작 쪽…],d 만든 날}}}.
// 색인의 지문(글·모양·GEN)이 같은 책은 다시 만들지 않습니다(--all 은 모두 다시). 묶음 PDF는 따로 두지 않고 앱이 이 책에서 그 쪽만 잘라 줍니다(app.js SW_BOOK).
// 자동 실행: .github/workflows/textbook-pdf.yml (main의 학습 내용이 바뀌면 → textbooks 브랜치에 PDF, main의 book/<언어>.json 색인 갱신 → tools/cf-build.js가 cf/book/으로 받음)
// 필요: playwright(chromium), python3 segno·pypdf, Pretendard 고정 TTF 폴더(환경변수 PRETENDARD; npm pack pretendard 의 dist/public/static/alternative)
const fs=require("fs"),path=require("path"),vm=require("vm"),{execFileSync}=require("child_process"),{chromium}=require("playwright");
const crypto=require("crypto"),GEN=1;   // GEN을 올리면 모든 책을 다시 만듭니다
const argv=process.argv.slice(2),lang=argv[0],opt=k=>{const i=argv.indexOf(k);return i<0?null:argv[i+1]},ALL=argv.includes("--all"),only=(opt("--only")||"").split(",").filter(Boolean);
const HERE=__dirname,root=path.join(HERE,"../.."),OUT=path.resolve(opt("--out")||path.join(root,"book")),out=path.join(OUT,lang),SITE="speakworld.pages.dev";
const esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const ctx={console};ctx.window=ctx;vm.createContext(ctx);
for(const f of ["langs.js",`lang/${lang}/config.js`,`lang/${lang}/data.js`])try{vm.runInContext(fs.readFileSync(path.join(root,f),"utf8")+"\n;try{this.__D=DATA;this.__S=typeof SUBPIC!=='undefined'?SUBPIC:{}}catch(e){}",ctx)}catch(e){if(!/langs/.test(f))throw e}
const D=ctx.__D,SUBPIC=ctx.__S||{},L=ctx.LANG;
const meta=(()=>{const s=fs.readFileSync(path.join(root,"langs.js"),"utf8"),m=s.match(new RegExp(`\\{code:"${lang}"[^\\n]*`));const g=k=>{const x=m&&m[0].match(new RegExp(`\\b${k}:"([^"]*)"`));return x?x[1]:""};return {ko:g("ko")||L.name,native:g("native")||L.native,c:g("c")||L.color||"#005595"}})();
// 배우는 언어 글꼴(본문). 한글은 Pretendard, 로마자·숫자는 Noto Sans
const FONT={lo:"Noto Sans Lao Looped",th:"Noto Sans Thai Looped",km:"Noto Sans Khmer",ne:"Noto Sans Devanagari",bn:"Noto Sans Bengali",zh:"Noto Sans SC",ja:"Noto Sans JP"}[lang]||"Noto Sans";
const BIG=/^(lo|th|km|ne|bn)$/.test(lang);
const SUBS=[];for(const p of D.P){if(/^(P8|PH)$/.test(p.id))continue;for(const s of p.subs)if(s.b.some(c=>D.B[c]&&!D.B[c].info))SUBS.push({id:s.id,name:s.name,part:p,b:s.b.filter(c=>D.B[c]&&!D.B[c].info)})}
const qr=u=>execFileSync("python3",["-c","import segno,sys,io;b=io.BytesIO();segno.make(sys.argv[1],error='m').save(b,kind='svg',border=0,xmldecl=False,svgns=True,dark='#16202C');sys.stdout.buffer.write(b.getvalue())",u]).toString().replace(/width="(\d+)" height="(\d+)"/,'viewBox="0 0 $1 $2"');
const tl=s=>`<span class="tl" lang="${lang}">${esc(s)}</span>`;
const ex=e=>`<li><div class="k">${tl(e[0])}</div><div class="r">${esc(e[1])}</div><div class="t">${esc(e[2])}</div></li>`;
const word=x=>{const note=String(x[1]||""),m=String(x[3]||""),extra=note.split(" · ").slice(1).join(" · ");
  return `<article class="w"><div class="hd"><b class="tl" lang="${lang}">${esc(x[0])}</b><span class="r">${esc(x[2])}</span><span class="t">${esc(m||note)}</span>${extra?`<span class="h">${esc(extra)}</span>`:""}</div><ol>${(x[4]||[]).map(ex).join("")}</ol></article>`};
const sec=(k,body,cls)=>body?`<section class="s${cls?" "+cls:""}"><h3>${k}</h3>${body}</section>`:"";
function body(b){const len=a=>a&&a.length,sp=!!b.sp,lis=!!b.lis||sp;/* b.sp = 인사말 원고: speech first, then 바꿔 말하기 (b.sv) */
  const dl=sec(sp?"원고":lis?"본문":"대화",len(b.dl)?`<div class="dl${b.dl.some(d=>d[0])?"":" one"}">${b.dl.map(d=>`<div class="ln"><b class="who">${esc(d[0]||"")}</b><div><div class="k">${tl(d[1])}</div><div class="r">${esc(d[2]||"")}</div></div><div class="t">${esc(d[3])}</div></div>`).join("")}</div>`:"");
  return [
    len(b.tp)?`<aside class="tips"><b>도움말</b><ol>${b.tp.map(t=>`<li>${esc(String(t).replace(/^•\s*/,""))}</li>`).join("")}</ol></aside>`:"",
    lis?dl:"",
    sec("바꿔 말하기",sp&&len(b.sv)?`<div class="dl">${b.sv.map(d=>`<div class="ln"><b class="who">${esc(d[0])}</b><div><div class="k">${tl(d[1])}</div><div class="r">${esc(d[2]||"")}</div></div><div class="t">${esc(d[3])}</div></div>`).join("")}</div>`:""),
    sec(lis?"단어":"단어와 예문",len(b.w)?b.w.map(word).join(""):""),
    sec("짝말",len(b.pr)?`<div class="pr">${b.pr.map(p=>`<div>${p.map(z=>`<span><b class="tl" lang="${lang}">${esc(z[0])}</b><em class="r">${esc(z[1])}</em><i class="t">${esc(z[2])}</i></span>`).join('<u>↔</u>')}</div>`).join("")}</div>`:""),
    lis?"":dl,
    sec("정리",len(b.sm)&&b.sm[0]?`<div class="rule"><div class="k">${tl(b.sm[0])}</div><div class="r">${esc(b.sm[1]||"")}</div><div class="t">${esc(b.sm[2]||"")}</div></div>`:""),
    sec("확인 문제",len(b.qz)?`<ol class="qz">${b.qz.map(q=>`<li><div>${esc(q[0])}</div><u></u></li>`).join("")}</ol><div class="an"><b>답</b> ${b.qz.map((q,i)=>`<span>${i+1}. ${esc(q[1])}</span>`).join(" ")}</div>`:"")].join("")}
function html(s,date){const rows=s.b,m=meta.c,no=rows[0].split("-").slice(0,2).join("-"),js=x=>JSON.stringify(String(x));
  const BOX=`font:500 8.4pt Pretendard,"Noto Sans";color:#55657A;`,NUM=`font:700 10pt "Space Grotesk";color:${m};`,RULE=`border-bottom:.6pt solid #C3CFDB;padding-bottom:1.6mm;vertical-align:bottom;margin-bottom:5mm;`;
  const css=`:root{--m:${m};--soft:color-mix(in srgb,${m} 8%,#fff);--dark:color-mix(in srgb,${m} 78%,#000);--line:color-mix(in srgb,${m} 24%,#fff);--f:"${FONT}";--k:${BIG?1.12:1}}`+
  `@page{size:A4;margin:24mm 17mm 19mm}@page:left{margin-left:16mm;margin-right:20mm;@bottom-left{content:counter(page);${NUM}}@bottom-right{content:"${SITE}";${BOX}}}@page:right{margin-left:20mm;margin-right:16mm;@bottom-right{content:counter(page);${NUM}}@bottom-left{content:${js(date)};${BOX}}}`+
  rows.map((c,i)=>`@page l${i}:left{@top-left{content:${js("SpeakWorld  ·  "+meta.ko+"  ·  "+s.part.ko+"  ·  "+s.name)};${BOX}${RULE}width:100%;text-align:left}}@page l${i}:right{@top-right{content:${js(c+"  "+D.B[c].t)};${BOX}${RULE}width:100%;text-align:right}}.l${i}{page:l${i}}`).join("");
  const link=c=>`https://${SITE}/#${lang}/${c}`;
  const open=`<section class="op"><div class="bk"><img src="${"data:image/png;base64,"+fs.readFileSync(path.join(root,"icon-192.png")).toString("base64")}"><b>SpeakWorld</b><span>${esc(meta.ko)} 배우기</span><em>${esc(s.part.ko)}</em></div><div class="no">${no}</div><h1>${esc(s.name)}</h1><p class="en"><span class="tl" lang="${lang}">${esc(meta.native)}</span> · ${esc(s.part.ko)} · 묶음 ${rows.length}개</p><div class="pq"><div class="pic">${SUBPIC[s.id]||""}</div><div class="qr">${qr(link(rows[0]))}<span>${SITE}</span></div></div><nav>${rows.map((c,i)=>`<a href="#n${i}"><i>${c}</i><span>${esc(D.B[c].t)}</span><em class="tl" lang="${lang}">${esc(String(D.B[c].h||"").split(" · ").slice(0,4).join(" · "))}</em><u></u><b data-p="n${i}"></b></a>`).join("")}</nav><p class="asof">${date} 기준 · 앱의 내용이 바뀌면 이 교재도 새로 만들어집니다.</p></section>`;
  const ls=rows.map((c,i)=>{const b=D.B[c];return `<section class="le l${i}" id="n${i}"><header><div class="hh"><span class="num">${c}</span><h2>${esc(b.t)}</h2><p class="en tl" lang="${lang}">${esc(b.h||"")}</p></div><div class="q">${qr(link(c))}</div></header>${b.i?`<p class="in">${esc(b.i)}</p>`:""}${body(b)}</section>`}).join("");
  const KO="U+1100-11FF,U+3000-303F,U+3130-318F,U+A960-A97F,U+AC00-D7FF,U+FF00-FFEF";
  return `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>SpeakWorld ${esc(meta.ko)} ${no} ${esc(s.name)}</title><style>${[["Regular",400],["Medium",500],["SemiBold",600],["Bold",700]].map(([n,v])=>`@font-face{font-family:Pretendard;font-weight:${v};src:url(http://book.local/pt/Pretendard-${n}.ttf);unicode-range:${KO}}@font-face{font-family:PretendardAll;font-weight:${v};src:url(http://book.local/pt/Pretendard-${n}.ttf)}`).join("")}</style><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Noto+Sans:wght@400;500;600;700${FONT==="Noto Sans"?"":"&family="+FONT.replace(/ /g,"+")+":wght@400;500;600;700"}&display=block"><style>${css}${fs.readFileSync(path.join(HERE,"book.css"),"utf8")}</style></head><body>${open}${ls}</body></html>`}
(async()=>{fs.mkdirSync(out,{recursive:true});const ip=path.join(OUT,lang+".json"),old=(()=>{try{return JSON.parse(fs.readFileSync(ip,"utf8")).subs||{}}catch(e){return {}}})();
  const today=new Date(Date.now()+9*36e5).toISOString().slice(0,10),CSS=fs.readFileSync(path.join(HERE,"book.css"),"utf8"),subs={};let made=0;
  const todo=[];for(const s of SUBS){const h=crypto.createHash("sha1").update(GEN+"\n"+html(s,"")).digest("hex").slice(0,10),o=old[s.id],f=path.join(out,s.id+".pdf");
    if(only.length?!only.includes(s.id):(!ALL&&o&&o.h===h&&fs.existsSync(f))){if(o&&fs.existsSync(f))subs[s.id]=o;continue}todo.push([s,h,f])}
  for(const f of fs.readdirSync(out))if(f.endsWith(".pdf")&&!SUBS.some(s=>s.id+".pdf"===f)){fs.unlinkSync(path.join(out,f));console.log(lang,"지움",f)}
  if(todo.length){const b=await chromium.launch(),p=await b.newPage();let cur="";
  // 글꼴은 굵기별 고정 파일로 받습니다(가변 글꼴은 PDF가 커지고 글자가 거칠어짐)
  await p.route("https://fonts.googleapis.com/**",async r=>{const x=await r.fetch({headers:{"user-agent":"x"}});await r.fulfill({response:x})});
  await p.route("http://book.local/**",r=>{const u=new URL(r.request().url()).pathname;r.fulfill(u.startsWith("/pt/")?{path:path.join(process.env.PRETENDARD||"/tmp/pt/package/dist/public/static/alternative",path.basename(u)),headers:{"access-control-allow-origin":"*"}}:{body:cur,contentType:"text/html; charset=utf-8"})});
  for(const [s,h,f] of todo){const t0=Date.now();cur=html(s,today);await p.goto("http://book.local/"+s.id+".html",{waitUntil:"networkidle"});await p.evaluate(()=>document.fonts.ready);
    const pr=()=>p.pdf({path:f,preferCSSPageSize:true,printBackground:true,outline:true,tagged:true});await pr();
    // 3쪽 이상인 묶음은 글자를 조금 줄여 쪽이 줄어들 때만 줄인 채로 둡니다(펼친 두 쪽에 한 묶음이 목표)
    const look=()=>JSON.parse(execFileSync("python3",[path.join(HERE,"places.py"),f]).toString()),len=a=>s.b.map((r,i)=>(a.at["n"+(i+1)]||a.n+1)-a.at["n"+i]);
    let at=look();const l0=len(at),big=l0.map((n,i)=>n>=3?i:-1).filter(i=>i>=0);
    if(big.length){await p.evaluate(b=>b.forEach(i=>document.getElementById("n"+i).classList.add("fit")),big);await pr();const l1=len(look()),no=big.filter(i=>l1[i]>=l0[i]);
      await p.evaluate(b=>b.forEach(i=>document.getElementById("n"+i).classList.remove("fit")),no);await pr();at=look()}
    await p.evaluate(a=>document.querySelectorAll("[data-p]").forEach(e=>e.textContent=a[e.dataset.p]||""),at.at);await pr();
    execFileSync("python3",[path.join(HERE,"places.py"),f,"save"]);
    subs[s.id]={p:at.n,kb:Math.round(fs.statSync(f).size/1024),h,s:s.b.map((c,i)=>at.at["n"+i]),d:today};made++;console.log(lang,s.id,s.name,at.n+"쪽",subs[s.id].kb+"KB",(Date.now()-t0)+"ms")}
  await b.close()}
  const ord={};for(const s of SUBS)if(subs[s.id])ord[s.id]=subs[s.id];
  fs.writeFileSync(ip,JSON.stringify({gen:GEN,subs:ord})+"\n");console.log(lang+": "+made+"권 새로 만듦, 모두 "+Object.keys(ord).length+"권")})();
