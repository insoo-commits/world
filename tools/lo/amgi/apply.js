// put the 암기 items of one bundle into lang/lo/data.js (w[5] = [lo, rd, ko, explanation])
const fs=require("fs"),path=require("path"),R=path.join(__dirname,"../../../")+"/",F=R+"lang/lo/data.js",bun=process.argv[2];
const src=fs.readFileSync(F,"utf8"),re=/const DATA=JSON\.parse\((".*?")\);/s,m=src.match(re);
const D=JSON.parse(JSON.parse(m[1]));
if("const DATA=JSON.parse("+JSON.stringify(JSON.stringify(D))+");"!==m[0])throw "round trip differs";
const rows={};for(const f of fs.readdirSync(R+"tools/lo/amgi").filter(f=>/^out_\d\d\.tsv$/.test(f)))
  for(const l of fs.readFileSync(R+"tools/lo/amgi/"+f,"utf8").split("\n")){const c=l.split("\t");if(c.length===10)rows[c[0]]=c}
if(!bun||!D.B[bun])throw "usage: node tools/lo/amgi/apply.js <bundle id, e.g. 1-01-02>";
const b=D.B[bun];let n=0;if(b.w.some(w=>w[5]))throw bun+" already has 암기 (w[5]) — not applied twice";
b.w.forEach((w,i)=>{const r=rows[bun+"#"+(i+1)];if(!r)throw "no row "+bun+"#"+(i+1);
  const s=/^기존 예문 (\d)$/.exec(r[5]);
  if(s){const k=+s[1]-1,old=w[4][k];w[5]=[old[0],old[1],old[2],r[4]];w[4][k]=[r[6],r[7],r[8]]}
  else w[5]=[r[1],r[2],r[3],r[4]];
  w.length=6;n++});
fs.writeFileSync(F,src.replace(re,()=>"const DATA=JSON.parse("+JSON.stringify(JSON.stringify(D))+");"));
console.log(bun,n,"words");for(const w of b.w)console.log(w[0],"|",w[5][0],"|",w[4].map(e=>e[0]).join(" / "));
