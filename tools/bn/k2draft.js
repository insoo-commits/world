/* One-off helper: turns JeyCampus K2 기초회화 (Korean → Bengali) into Bengali-pack drafts (DSL of tools/bn/build.js).
   node tools/bn/k2draft.js <kor-app-en>/data/bn/K2.json > draft.txt   — the drafts are then edited by hand into tools/bn/src/. */
const K = require(require("path").resolve(process.argv[2]));
const KOREA = /한국|김치|교수|학과|대학|기숙사|키오스크|삼겹살|불고기|비빔밥|떡볶이|김밥|된장|찌개|소주|막걸리|[0-9,]+ ?원|천 원|만 원|티머니|교통카드|지하철|KTX|외국인|출입국|TOPIK|토픽|한글|추석|설날|전주|서울|부산|제주|강의|수업|과제|시험|학기|등록금|룸메이트|편의점|배달 앱|카톡|카카오|미얀마|태국|베트남|떡|반찬|김|국수|라면|소주|노래방|PC방|찜질방|존댓말|반말|선배|후배|도서관|학생증|학교 식당/;
const NAME = [["স্যাম","ইনসু","샘","인수"],["মিনহা","রহিমা","민하","라히마"],["মারিয়া","ফাতেমা","마리아","파테마"]];
const fixName = (bn, ko) => { for (const [a, b, c, d] of NAME){ bn = bn.split(a).join(b); ko = ko.split("김" + c).join(d).split(c).join(d); } return [bn, ko]; };
const clean = s => s.replace(/\([^)]*\)/g, "").trim();
const tidyKo = s => s.replace(/ 씨/g, " 씨");
let out = [];
for (const b of K){
  out.push(`@ ${b.code} | ${b.t} | ${b.i[0]}`);
  for (const w of [...(b.w || []), ...(b.f || [])]){
    const cands = w[2].split(/[,;\/]| বা | অথবা /).map(clean).filter(Boolean);
    const exs = w[3].map(e => fixName(e[2], e[0])).filter(([bn, ko]) => !KOREA.test(ko) && !/কোরিয়|কিমচি|ওন\b|উওন/.test(bn));
    const stem = c => c.length > 3 ? c.slice(0, c.length - 1) : c;
    let best = cands[0], hit = -1;
    for (const c of cands){ const n = exs.filter(([bn]) => bn.includes(stem(c))).length; if (n > hit){ hit = n; best = c; } }
    const flag = exs.length < 2 ? "  ##FEW" : hit < 1 ? "  ##NOHIT" : "";
    out.push(`w ${best} | ${w[0]}${cands.length > 1 ? " · (" + cands.join(", ") + ")" : ""} | ${w[0]}${flag}`);
    for (const [bn, ko] of exs) out.push(`e J | ${bn} | ${tidyKo(ko)}`);
  }
  for (const t of b.tp || []) out.push(`t ${t[0]}`);
  for (const d of b.dl || []){ const [bn, ko] = fixName(d[2], d[1]); out.push(`d ${fixName("", d[0])[1]} | ${bn} | ${ko}`); }
  out.push("");
}
console.log(out.join("\n"));
