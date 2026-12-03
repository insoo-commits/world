/* Greek pack source check: node tools/el/lint.js tools/el/src/p5a.txt [...]
   Checks the line DSL of one or more source files: format, 3 examples per word, headword (any inflected form) in at least
   one example, intro length (2 lines on PC = about 66–95 Korean-counted chars, 2 sentences), at most 3 tips, known speakers,
   Greek text has no Latin letters, Korean translations present. Exit code 1 when there are errors. */
const fs = require("fs");
const SPK = require("./spk.js");
const deacc = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").normalize("NFC").toLowerCase().replace(/ς/g, "σ");
const toks = s => deacc(s).replace(/[^α-ω\s-]/g, " ").split(/\s+/).filter(Boolean);
const END = /(ομαστε|οσαστε|ονται|ομουν|ουσαμε|ουσατε|ουσαν|ομαι|εσαι|εται|ουμε|ουνε|αμε|ατε|ουν|ετε|εισ|ειτε|ει|ω|οσ|ου|ον|οι|ουσ|ων|ασ|εσ|α|η|ησ|ο|ι|ια|ιο|ιου|ιων|ε|ησα|ησε|ισα|ισε|σα|σε|ξα|ξε|ψα|ψε|ηκα|ηκε)$/;
const stem = w => { const b = w.replace(END, ""); return b.length >= 3 ? b : w.length > 4 ? w.slice(0, -2) : w; };
const IRR = require("./irr.js");
function hasForm(sent, hw){
  const S = toks(sent), H = toks(hw.replace(/^…|…$/g, ""));
  if (!H.length) return true;
  return H.filter(h => h.length > 2 || H.length === 1).every(h => {
    const z = [stem(h), ...(IRR[h] || []).map(deacc)];
    return S.some(y => y === h || z.some(q => q.length >= 2 && (q.length >= 3 ? y.startsWith(q) : y === q)));
  });
}
const kolen = s => [...s.replace(/\[\[([^\]]+)\]\]/g, (m, a) => a + "(" + "가".repeat(Math.ceil(a.length * 0.8)) + ")")].reduce((a, c) => a + (/[가-힣]/.test(c) ? 1 : /[Ͱ-Ͽἀ-῿]/.test(c) ? 0.62 : /\s/.test(c) ? 0.32 : 0.55), 0);
let errs = 0, warns = 0;
const E = (f, n, m) => { errs++; console.log("ERROR " + f + ":" + n + " " + m); }, W = (f, n, m) => { warns++; console.log("warn  " + f + ":" + n + " " + m); };
for (const file of process.argv.slice(2)){
  const pid = (/p(\d)/.exec(file) || [])[1];
  let b = null, bn = 0; const seen = new Set();
  const done = (n) => { if (!b) return; bn++;
    if (!b.w.length) E(file, b.n, b.code + " no words");
    if (b.tp > 3) E(file, b.n, b.code + " more than 3 tips (" + b.tp + ")");
    if (b.tp < 1) W(file, b.n, b.code + " no tip");
    if (!b.dl && pid === "5") W(file, b.n, b.code + " no dialog");
    for (const w of b.w){
      if (w.e.length !== 3) E(file, w.n, b.code + " '" + w.hw + "' has " + w.e.length + " examples (need 3)");
      if (pid !== "6" && pid !== "7" && !w.e.some(e => hasForm(e, w.hw))) W(file, w.n, b.code + " headword '" + w.hw + "' not found in its examples (inflected forms count; add the form to tools/el/irr.js if irregular)");
    } };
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
      if (L < 62 || L > 92) W(file, n, b.code + " intro length " + Math.round(L) + " (aim 66–90, 2 lines on PC)");
      if (ss !== 2) W(file, n, b.code + " intro has " + ss + " sentence(s), aim 2");
      return; }
    if (!b) return E(file, n, "line before @");
    const greekOK = s => { if (/[A-Za-z]/.test(s.replace(/\[\[[^\]]*\]\]/g, "")) && pid !== "6") return false; return true; };
    if (k === "w"){ if (t.length < 3 || t.length > 4) return E(file, n, "w needs 3 fields: greek | 뜻 · 설명 | 뜻");
      if (!/[α-ωά-ώΑ-Ω]/.test(t[0])) E(file, n, "headword has no Greek: " + t[0]);
      if (!/[가-힣]/.test(t[2])) E(file, n, "w meaning has no Korean");
      b.w.push({hw: t[0], n, e: []}); return; }
    if (k === "e"){ const w = b.w[b.w.length - 1]; if (!w) return E(file, n, "e before w");
      if (t.length !== 3 || t[0] !== "N") return E(file, n, "e line: e N | greek | 한국어");
      if (!/[α-ωά-ώΑ-Ω]/.test(t[1])) E(file, n, "example has no Greek");
      if (!greekOK(t[1])) W(file, n, "Latin letters in a Greek sentence: " + t[1]);
      if (/\?/.test(t[1])) E(file, n, "Greek question mark is ; (not ?): " + t[1]);
      if (!/[가-힣]/.test(t[2])) E(file, n, "example has no Korean");
      w.e.push(t[1]); return; }
    if (k === "t"){ b.tp++; if (!/^•/.test(rest.trim())) W(file, n, "tip should start with •"); return; }
    if (k === "d"){ b.dl++; if (t.length !== 3) return E(file, n, "d 이름 | greek | 한국어");
      if (SPK[t[0]] === undefined) E(file, n, "unknown speaker '" + t[0] + "' (use one from tools/el/spk.js)");
      if (/\?/.test(t[1])) E(file, n, "Greek question mark is ; (not ?): " + t[1]); return; }
    if (k === "p"){ if (t.length !== 2) E(file, n, "p a | b"); else for (const x of t) if (!b.w.some(w => w.hw === x)) E(file, n, "pair word is not a headword of this bundle: " + x); return; }
    if (k === "s" || k === "q") return;
    E(file, n, "unknown line type " + k);
  });
  done();
  console.log(file + ": " + bn + " bundles");
}
console.log(errs + " error(s), " + warns + " warning(s)");
process.exit(errs ? 1 : 0);
