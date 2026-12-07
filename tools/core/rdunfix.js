/* 2026-12-07: undo the damage tools/core/rdpost.js did to Korean MEANINGS. Its inline rule took every "word(한글)" inside text
   (tips, quiz, hints, example meanings, info) as a reading and turned ㅅ finals into ㅌ, but in these packs the brackets are
   mostly meanings: ຫຍັງ(무엇→무엍), ແຊບ(맛있다→맡있다), ທີ່(곳→곹), ຄວາມ(뜻→띁). This puts ㅅ back inside those brackets,
   except real ㅌ words (끝, 같다, 붙다, 밑, 밭, 맡기다, 낱말, 볕 …). Readings (w[2], examples, pr, dl, sm, NRD) are not touched.
   node tools/core/rdunfix.js <code>   (running it again changes nothing) */
const fs = require("fs"), path = require("path");
const code = process.argv[2]; if (!code) throw new Error("usage: node tools/core/rdunfix.js <code>");
const LAT = code === "sw" || code === "rw";
const file = path.join(__dirname, "../../lang", code, "data.js");
const L = fs.readFileSync(file, "utf8").split("\n"), i = L.findIndex(x => x.startsWith("const DATA=JSON.parse("));
const D = JSON.parse(JSON.parse(L[i].match(/^const DATA=JSON\.parse\((".*")\);$/)[1]));
const FOREIGN = LAT ? "A-Za-z'’" : "\\u0E00-\\u0EFF\\u1780-\\u17FF\\u19E0-\\u19FF";
const INL = new RegExp("([" + FOREIGN + "][" + FOREIGN + " \\-]*?)\\(([\\uAC00-\\uD7A3][\\uAC00-\\uD7A3 ,.!?~-]*?)(\\s·\\s[^)]*)?\\)", "g");
/* real ㅌ words: kept whole */
const KEEP = new Set("끝 끝나다 끝났어요 끝내다 뒤끝 같다 같이 같은 같아요 붙다 붙이다 붙어 밑 밑에 밑으로 솥 얕다 얕은 뱉다 밭 꽃밭 바깥 바깥쪽 낱말 낱자 맡기다 맡긴다는 맡겨 맡아 맡다 햇볕 볕 겉옷 팥 곁 끝까지".split(" "));
/* real ㅌ syllables inside an otherwise damaged word (햍볕이 → 햇볕이) */
const KEEPSYL = new Set(["볕"]);
const isT = c => { const n = c.charCodeAt(0) - 0xAC00; return n >= 0 && n < 11172 && n % 28 === 25; };
let changed = 0;
const fixWord = w => KEEP.has(w) || ![...w].some(isT) ? w : [...w].map(c => isT(c) && !KEEPSYL.has(c) ? String.fromCharCode(c.charCodeAt(0) - 6) : c).join("");
const inline = s => typeof s !== "string" ? s : s.replace(INL, (all, a, r, rest) => { const r2 = r.replace(/[가-힣]+/g, fixWord); if (r2 !== r) changed++; return a + "(" + r2 + (rest || "") + ")"; });
const deep = v => typeof v === "string" ? inline(v) : Array.isArray(v) ? v.map(deep) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)])) : v;
for (const b of Object.values(D.B)){
  for (const k of ["h", "i", "tp", "nx", "qz", "info"]) if (b[k] != null) b[k] = deep(b[k]);
  for (const w of b.w || []){ w[1] = inline(w[1]); for (const e of w[4] || []) e[2] = inline(e[2]); }
}
L[i] = "const DATA=JSON.parse(" + JSON.stringify(JSON.stringify(D)) + ");";
fs.writeFileSync(file, L.join("\n"));
console.log(code, "brackets fixed", changed);
