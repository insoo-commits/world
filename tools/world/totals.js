/* SpeakWorld: language-list numbers (b = bundles, w = words) in langs.js, counted from each lang/<code>/data.js the same way the
   main header counts them (app.js renderTop: bundles without .info, words = sum of w). RYU 2026-12-15 (개선 제안 4): the list showed
   hand-typed numbers that went stale (lo 735 → 749, km 90 → 111). Run after any content change:  node tools/world/totals.js
   (--check only reports, exit 1 when something differs; the release check runs it). */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..", ".."), lf = path.join(root, "langs.js");
let src = fs.readFileSync(lf, "utf8"), diff = 0;
const fmt = n => n.toLocaleString("en-US");
src = src.replace(/\{code:"(\w+)"([^\n]*?) b:"([\d,]+)", w:"([\d,]+)"/g, (all, code, mid, b, w) => {
  const f = path.join(root, "lang", code, "data.js");
  if (!fs.existsSync(f)) return all;
  const m = fs.readFileSync(f, "utf8").match(/const DATA=JSON\.parse\((".*?")\);/s);
  if (!m) { console.warn(code + ": DATA not found"); return all; }
  const B = Object.values(JSON.parse(JSON.parse(m[1])).B).filter(x => !x.info);
  const nb = fmt(B.length), nw = fmt(B.reduce((n, x) => n + (x.w || []).length, 0));
  if (nb !== b || nw !== w) { diff++; console.log(`${code}: bundles ${b} → ${nb}, words ${w} → ${nw}`); }
  return `{code:"${code}"${mid} b:"${nb}", w:"${nw}"`;
});
if (process.argv.includes("--check")) process.exit(diff ? 1 : 0);
if (diff) fs.writeFileSync(lf, src); else console.log("langs.js numbers already match the data");
