/* One-off helper: K2 drafts (k2draft.js output) + hand review (tools/bn/review.txt) -> tools/bn/src/p5k2.txt.
   Review blocks: "@ K2-x-nn > 1-aa-bb | title | intro" keeps a bundle (others are dropped);
   -w <ko>  drop a word · =w <ko> | <bn> | <note> | <meaning>  change a word · -e <bn part>  drop examples ·
   +e <ko> | <src> | <bn> | <ko sentence>  add an example · +w <bn> | <note> | <meaning> (new word, then +e with its meaning) ·
   t / d / s / q lines replace the bundle's tips / dialog / summary / quiz. */
const fs = require("fs");
const [draftF, reviewF, outF] = process.argv.slice(2);
const parse = txt => { const B = {}; let b = null, w = null;
  for (const l of txt.split("\n")){ if (!l.trim()) continue; const t = l.slice(2).split(" | ");
    if (l[0] === "@"){ b = {code: t[0], t: t[1], i: t[2], w: [], tp: [], dl: []}; B[t[0]] = b; }
    else if (l[0] === "w"){ w = {bn: t[0], note: t[1], ko: t[2].replace(/\s+##\w+$/, ""), e: []}; b.w.push(w); }
    else if (l[0] === "e") w.e.push({src: t[0], bn: t[1], ko: t[2]});
    else if (l[0] === "t") b.tp.push(l.slice(2)); else if (l[0] === "d") b.dl.push(l.slice(2)); }
  return B; };
const D = parse(fs.readFileSync(draftF, "utf8"));
const out = []; let cur = null, errs = [];
const flush = () => { if (!cur) return; const b = cur;
  out.push(`@ ${b.code} | ${b.t} | ${b.i}`);
  for (const w of b.w){ if (w.e.length < 2) errs.push(b.code + " " + w.ko + ": " + w.e.length + " examples");
    out.push(`w ${w.bn} | ${w.note} | ${w.ko}`); for (const e of w.e) out.push(`e ${e.src} | ${e.bn} | ${e.ko.replace(/인수이에요/g, "인수예요")}`); }
  for (const t of b.ntp || []) out.push("t " + t); for (const d of b.ndl || []) out.push("d " + d);
  if (b.sm) out.push("s " + b.sm); for (const q of b.qz || []) out.push("q " + q); out.push(""); cur = null; };
for (const l of fs.readFileSync(reviewF, "utf8").split("\n")){
  if (!l.trim() || l.startsWith("#")) continue;
  const op = l.slice(0, 2), rest = l.slice(3), t = rest.split(" | ");
  if (l[0] === "@"){ flush(); const m = /^@ (\S+) > (\S+) \| (.*?) \| (.*)$/.exec(l) || /^@ (NEW) > (\S+) \| (.*?) \| (.*)$/.exec(l);
    if (!m) throw new Error("bad @ " + l); const src = m[1] === "NEW" ? {w: []} : D[m[1]]; if (!src) throw new Error("no " + m[1]);
    cur = {code: m[2], t: m[3], i: m[4], w: JSON.parse(JSON.stringify(src.w)), ntp: [], ndl: []}; continue; }
  const W = ko => { const w = cur.w.find(x => (x.k0 || x.ko) === ko) || cur.w.find(x => x.ko === ko); if (!w) throw new Error(cur.code + " no word " + ko); return w; };
  if (op === "-w") cur.w.splice(cur.w.indexOf(W(rest.trim())), 1);
  else if (op === "=w"){ const w = W(t[0]); w.k0 = w.k0 || w.ko; w.bn = t[1]; w.note = t[2]; w.ko = t[3]; }
  else if (op === "+w"){ cur.w.push({bn: t[0], note: t[1], ko: t[2], k0: t[2], e: []}); }
  else if (op === "-e"){ const s = rest.trim(); let n = 0; for (const w of cur.w){ const k = w.e.length; w.e = w.e.filter(e => !e.bn.includes(s)); n += k - w.e.length; } if (!n) errs.push(cur.code + " -e no match " + s); }
  else if (op === "+e"){ W(t[0]).e.push({src: t[1], bn: t[2], ko: t[3]}); }
  else if (op === "^w"){ const w = W(t[0]); cur.w.splice(cur.w.indexOf(w), 1); cur.w.splice(+t[1], 0, w); }
  else if (l[0] === "t") cur.ntp.push(l.slice(2)); else if (l[0] === "d") cur.ndl.push(l.slice(2));
  else if (l[0] === "s") cur.sm = l.slice(2); else if (l[0] === "q") (cur.qz = cur.qz || []).push(l.slice(2));
  else throw new Error("bad line " + l);
}
flush();
fs.writeFileSync(outF, out.join("\n"));
console.log(errs.join("\n") || "ok");
