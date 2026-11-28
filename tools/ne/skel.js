/* One-off helper: skeleton of the Nepali 기초회화 from the Bengali pack's final sources (same bundles, Korean side),
   with the JeyCampus Nepali sentence of the same Korean sentence filled in (J, or A when a name was changed).
   node tools/ne/skel.js <kor-app-en>/data/ne/K2.json > /tmp/ne-skel.txt — then written by hand into tools/ne/src/p5.txt. */
const fs = require("fs"), path = require("path");
const K = require(path.resolve(process.argv[2]));
const S = new Map();
const add = (ko, ne) => { if (ko && ne && !S.has(ko.trim())) S.set(ko.trim(), ne.trim()); };
for (const b of K){ for (const w of [...(b.w || []), ...(b.f || [])]) for (const e of w[3]) add(e[0], e[2]); for (const d of b.dl || []) add(d[1], d[2]); }
const KO = [["라히마", "시타"], ["카림", "람"], ["아이샤", "기타"], ["파테마", "사리타"]];
const back = ko => ko.replace(/인수예요/g, "샘이에요").replace(/인수입니다/g, "샘입니다").replace(/인수/g, "샘").replace(/라히마/g, "민하").replace(/파테마/g, "마리아");
const NE = [["स्याम", "इन्सु"], ["मिन्हा", "सीता"], ["मारिया", "सरिता"]];
const fwd = ne => { let x = ne; for (const [a, b] of NE) x = x.split(a).join(b); return x; };
const koN = ko => { let x = ko; for (const [a, b] of KO) x = x.split(a).join(b); return x; };
const src = ["p5_sample.txt", "p5.txt"].map(f => fs.readFileSync(path.join(__dirname, "../bn/src", f), "utf8")).join("\n");
let hit = 0, miss = 0;
for (const l of src.split("\n")){
  if (!l.trim() || l[0] === "#"){ console.log(l); continue; }
  const t = l.slice(2).split(" | ");
  if (l[0] === "e"){
    const ko = t[2], ne = S.get(back(ko)) || S.get(ko);
    if (ne && (t[0] === "J" || t[0] === "A")){ const f = fwd(ne); hit++; console.log(`e ${f === ne && !/인수|라히마/.test(ko) ? "J" : "A"} | ${f} | ${koN(ko)}`); }
    else { miss++; console.log(`e ? | ${t[1]} | ${koN(ko)}`); }
  } else if (l[0] === "d"){ const ne = S.get(back(t[2])); console.log(`d ${koN(t[0])} | ${ne ? "J:" + fwd(ne) : t[1]} | ${koN(t[2])}`); }
  else console.log(koN(l));
}
console.error("J/A", hit, "new", miss);
