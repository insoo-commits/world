/* Finds a headword in a Japanese sentence by its dictionary form (食べる in 食べました), with the word cache of rd.js. Used by build.js and lint.js.
   span(sentence, headword) -> [[start, end], …] (character places in the sentence, endings included) or null */
const {toks} = require("./rd.js");
const PUN = /[、。？！「」（）〜～…・\s,.?!]/g;
const norm = s => String(s).replace(/\s+/g, " ").trim();
/* word list with places: [{s surface, b dictionary form, c class, i start}] */
function words(t){ t = norm(t); const T = toks(t); if (!T) return null; const o = []; let i = 0; for (const [s, k, b, c] of T){ i = t.indexOf(s, i); o.push({s, k, b, c: c.toLowerCase(), i, z: i + s.length}); i += s.length; } return o; }
const same = (a, h) => h.c === "p" || h.c === "x" ? a.s === h.s || a.b === h.b : a.b === h.b || a.s === h.s;
/* the headword's own words, without the polite ending when something else is left */
function core(hw){ let H = (words(hw) || []).filter(w => w.c); const all = H.slice(); while (H.length > 1 && H[H.length - 1].c === "x") H.pop(); return [all, H]; }
function find(W, H){
  for (let i = 0; i + H.length <= W.length; i++){ let k = 0; while (k < H.length && same(W[i + k], H[k])) k++;
    if (k === H.length){ let e = i + k; if (/[vaxk]/.test(H[k - 1].c)) while (e < W.length && W[e].c === "x" && W[e].i === W[e - 1].z) e++; return [i, e]; } }
  return null;
}
function span(sen, hw){
  const t = norm(sen), W = words(t); if (!W) return null; const out = [];
  for (const p of String(hw).split(/\s*(?:·|…|\/)\s*/).map(x => x.replace(/^[、。？！「」\s]+|[、。？！「」\s]+$/g, "")).filter(Boolean)){
    const [all, H] = core(p); let r = all.length ? find(W, all) || find(W, H) : null;
    if (r){ out.push([W[r[0]].i, W[r[1] - 1].z]); continue; }
    const i = t.indexOf(p); if (i >= 0){ out.push([i, i + p.length]); continue; }
    /* the words are there, but apart (財布をなくす: なくした財布): mark each of them */
    const C = H.filter(h => !/[px]/.test(h.c)), hit = C.map(h => W.findIndex(w => same(w, h)));
    if (C.length > 1 && hit.every(x => x >= 0)){ for (const x of hit){ let e = x + 1; while (e < W.length && W[e].c === "x") e++; out.push([W[x].i, W[e - 1].z]); } continue; }
    return null;
  }
  return out.length ? out.sort((a, b) => a[0] - b[0]) : null;
}
module.exports = {span, words, core, find, norm, PUN};
