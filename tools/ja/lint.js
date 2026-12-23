/* Japanese pack source check: node tools/ja/lint.js tools/ja/src/p5a.txt [...]
   Format, 3 examples per word, headword (in any form: 食べる in 食べました; words already read by yomi.py) in at least one example, intro length (2 lines on PC = about 66–95
   Korean-counted chars, 2 sentences), at most 3 tips, known speakers, Japanese full-width punctuation (？ not ?, 、 not ，), no Chinese-only characters, Korean translations present. Exit code 1 when there are errors. */
const fs = require("fs");
const SPK = require("./spk.js"), {span} = require("./match.js");
const has = (sen, w) => !!span(sen, w);
const kolen = s => [...s.replace(/\[\[([^\]]+)\]\]/g, (m, a) => a + "(" + "가".repeat([...a].length * 2) + ")")].reduce((a, c) => a + (/[가-힣㐀-鿿]/.test(c) ? 1 : /\s/.test(c) ? 0.32 : 0.55), 0);
const HAN = /[ぁ-ゖァ-ヺー㐀-鿿A-Z]/;
const NOTJA = /[们这说话国语学会时见谢对没还过来点钱买卖车场饭馆电话个样难应该让认识请问开关门后东书长间头发体吗呢吧哪什么]/, OKJA = /[国学会点来体没]/;
let errs = 0, warns = 0;
const E = (f, n, m) => { errs++; console.log("ERROR " + f + ":" + n + " " + m); }, W = (f, n, m) => { warns++; console.log("warn  " + f + ":" + n + " " + m); };
for (const file of process.argv.slice(2)){
  const pid = (/p(\d)/.exec(file) || [])[1];
  let b = null, bn = 0; const seen = new Set();
  const done = () => { if (!b) return; bn++;
    if (!b.w.length) E(file, b.n, b.code + " no words");
    if (b.tp > 3) E(file, b.n, b.code + " more than 3 tips (" + b.tp + ")");
    if (b.tp < 1) W(file, b.n, b.code + " no tip");
    if (!b.dl && pid === "5") W(file, b.n, b.code + " no dialog");
    for (const w of b.w){
      if (w.e.length !== 3) E(file, w.n, b.code + " '" + w.hw + "' has " + w.e.length + " examples (need 3)");
      if (pid !== "6" && pid !== "7" && !w.e.some(e => has(e, w.hw))) W(file, w.n, b.code + " headword '" + w.hw + "' not found in its examples");
    } };
  const zh = (s, n) => { if (/[?!,，]/.test(s.replace(/\[\[[^\]]*\]\]/g, ""))) E(file, n, "use full-width ？！、 in Japanese: " + s); const x = [...s].find(c => NOTJA.test(c) && !OKJA.test(c)); if (x) E(file, n, "not a Japanese character: " + x + " in " + s); };
  fs.readFileSync(file, "utf8").split("\n").forEach((raw, i) => {
    const n = i + 1, l = raw.replace(/\s+$/, "");
    if (!l || l[0] === "#") return;
    const k = l[0], rest = l.slice(2), t = rest.split(" | ").map(x => x.trim());
    if (l[1] !== " ") return E(file, n, "second character must be a space");
    if (k === "@"){ done(); b = {code: t[0], n, w: [], tp: 0, dl: 0};
      if (!/^\d-\d\d-\d\d$/.test(t[0])) E(file, n, "bad code " + t[0]);
      if (seen.has(t[0])) E(file, n, "code twice " + t[0]); seen.add(t[0]);
      if (t.length !== 3) return E(file, n, "@ needs 3 fields");
      const L = kolen(t[2]), ss = t[2].split(/(?<=[.?!요])\s+/).filter(Boolean).length;
      if (L < 62 || L > 95) W(file, n, b.code + " intro length " + Math.round(L) + " (aim 66–90, 2 lines on PC)");
      if (ss !== 2) W(file, n, b.code + " intro has " + ss + " sentence(s), aim 2");
      return; }
    if (!b) return E(file, n, "line before @");
    if (k === "w"){ if (t.length < 3 || t.length > 4) return E(file, n, "w needs 3 fields: 日本語 | 뜻 · 설명 | 뜻");
      if (!HAN.test(t[0]) && pid !== "6") E(file, n, "headword has no Japanese: " + t[0]);
      if (!/[가-힣]/.test(t[2])) E(file, n, "w meaning has no Korean");
      zh(t[0], n); b.w.push({hw: t[0], n, e: []}); return; }
    if (k === "e"){ const w = b.w[b.w.length - 1]; if (!w) return E(file, n, "e before w");
      if (t.length !== 3 || t[0] !== "N") return E(file, n, "e line: e N | 日本語 | 한국어");
      if (!HAN.test(t[1])) E(file, n, "example has no Japanese");
      zh(t[1], n);
      if (!/[가-힣]/.test(t[2])) E(file, n, "example has no Korean");
      w.e.push(t[1]); return; }
    if (k === "t"){ b.tp++; if (!/^•/.test(rest.trim())) W(file, n, "tip should start with •"); return; }
    if (k === "d"){ b.dl++; if (t.length !== 3) return E(file, n, "d 이름 | 日本語 | 한국어");
      if (SPK[t[0]] === undefined) E(file, n, "unknown speaker '" + t[0] + "' (use one from tools/ja/spk.js)");
      zh(t[1], n); return; }
    if (k === "p"){ if (t.length !== 2) E(file, n, "p a | b"); else for (const x of t) if (!b.w.some(w => w.hw === x)) E(file, n, "pair word is not a headword of this bundle: " + x); return; }
    if (k === "s" || k === "q") return;
    E(file, n, "unknown line type " + k);
  });
  done();
  console.log(file + ": " + bn + " bundles");
}
console.log(errs + " error(s), " + warns + " warning(s)");
process.exit(errs ? 1 : 0);
