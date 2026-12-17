/* SpeakWorld: language-list numbers (b = bundles, w = words) in langs.js, counted from each lang/<code>/data.js the same way the
   main header counts them (app.js renderTop: bundles without .info + 종합정리 (BCOUNT), words = sum of w). RYU 2026-12-15 (개선 제안 4): the list showed
   hand-typed numbers that went stale (lo 735 → 749, km 90 → 111). Run after any content change:  node tools/world/totals.js
   (--check only reports, exit 1 when something differs; the release check runs it). */
const fs = require("fs"), path = require("path"), vm = require("vm");
/* v1.205.2 (RYU 2026-12-17 "종합정리를 묶음에 넣어서 차이가 있음. 모두 넣어줘"): 종합정리 bundles count as bundles here too (= stats total, BCOUNT).
   They are made at run time (app.js, lang.js RVW, after lang.js may regroup subs), so run config/data/lang.js in a sandbox and apply the same rule. */
function reviewCount(code) {
  const rd = f => { const p = path.join(root, "lang", code, f); return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : ""; };
  if (!/\bRVW\s*=/.test(rd("lang.js"))) return 0;
  const stub = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => "" : stub, apply: () => stub, construct: () => stub });
  const ctx = { console, window: {}, document: stub, navigator: { userAgent: "" }, location: { hash: "", search: "", pathname: "/" },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, sessionStorage: { getItem: () => null, setItem() {} },
    addEventListener() {}, setTimeout() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  vm.createContext(ctx);
  vm.runInContext(rd("config.js") + "\n;" + rd("data.js") + "\n;" + rd("lang.js") + `
;{const B=DATA.B,SUBS={};DATA.P.forEach(p=>p.subs.forEach(s=>{SUBS[s.id]=s}));let n=0;
if(typeof RVW!=="undefined")for(const sid of (RVW["*"]?Object.keys(SUBS):Object.keys(RVW))){const s=SUBS[sid];if(s&&s.b.length&&s.b.some(x=>B[x]&&!B[x].info&&B[x].w.length>=1))n++}
__rv=n}`, ctx);
  return ctx.__rv || 0;
}
const root = path.join(__dirname, "..", ".."), lf = path.join(root, "langs.js");
let src = fs.readFileSync(lf, "utf8"), diff = 0;
const fmt = n => n.toLocaleString("en-US");
src = src.replace(/\{code:"(\w+)"([^\n]*?) b:"([\d,]+)", w:"([\d,]+)"/g, (all, code, mid, b, w) => {
  const f = path.join(root, "lang", code, "data.js");
  if (!fs.existsSync(f)) return all;
  const m = fs.readFileSync(f, "utf8").match(/const DATA=JSON\.parse\((".*?")\);/s);
  if (!m) { console.warn(code + ": DATA not found"); return all; }
  const B = Object.values(JSON.parse(JSON.parse(m[1])).B).filter(x => !x.info);
  const nb = fmt(B.length + reviewCount(code)), nw = fmt(B.reduce((n, x) => n + (x.w || []).length, 0));
  if (nb !== b || nw !== w) { diff++; console.log(`${code}: bundles ${b} → ${nb}, words ${w} → ${nw}`); }
  return `{code:"${code}"${mid} b:"${nb}", w:"${nw}"`;
});
if (process.argv.includes("--check")) process.exit(diff ? 1 : 0);
if (diff) fs.writeFileSync(lf, src); else console.log("langs.js numbers already match the data");
