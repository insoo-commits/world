/* Swahili / Rwandan letters → 한글 독음, same style as the readings already in those packs (k t p = ㅋ ㅌ ㅍ). Only for new texts (인사말 원고).
   rd(text, known): known = Map of lower-case word → reading taken from the pack, used first. */
const V = {a: 0, e: 5, i: 20, o: 8, u: 13}, Y = {a: 2, e: 7, i: 20, o: 12, u: 17}, W = {a: 9, e: 15, i: 16, o: 14, u: 13};
const S = (l, v, t) => String.fromCharCode(0xAC00 + l * 588 + v * 28 + (t || 0));
const ON = {b: 7, c: 14, d: 3, f: 17, g: 0, h: 18, j: 12, k: 15, l: 5, m: 6, n: 2, p: 17, r: 5, s: 9, t: 16, v: 7, w: 11, x: 9, y: 11, z: 12};
const EU = 18;
module.exports = code => {
  const word = w0 => {
    let w = w0.toLowerCase().replace(/[’']/g, ""), o = "", i = 0;
    const add = (l, v) => { o += S(l, v); }, tail = t => { const c = o.charCodeAt(o.length - 1); if (o && c >= 0xAC00 && (c - 0xAC00) % 28 === 0){ o = o.slice(0, -1) + String.fromCharCode(c + t); return true; } return false; };
    while (i < w.length){
      const r = w.slice(i); let m;
      if (V[r[0]] !== undefined){ add(11, V[r[0]]); i++; continue; }
      if (code === "sw" && (m = /^ng'?(?=[aeiou])/.exec(r)) && w0.toLowerCase().includes("ng'") ){ if (!tail(21)) o += "응"; add(11, V[r[m[0].length]]); i += m[0].length + 1; continue; }
      /* m, n before a consonant */
      if ((m = /^m(?=[bcdfghjklmnprstvz])/.exec(r)) && !/^mw/.test(r)){ if (!tail(16)) o += "음"; i++; continue; }
      if (/^n(?=[bcdfghjklmnpqrstvzx])/.test(r) && !/^ny/.test(r)){ const g = /^n[gk]/.test(r); if (!tail(g ? 21 : 4)) o += g ? "응" : "은"; i++; continue; }
      if (code === "rw" && (m = /^(ts|pf|rw)(w|y)?([aeiou])/.exec(r))){ i += m[0].length; if (m[1] === "rw"){ o += "르"; add(11, W[m[3]]); } else add(m[1] === "ts" ? 14 : 17, (m[2] === "w" ? W : m[2] === "y" ? Y : V)[m[3]]); continue; }
      if (code === "sw" && (m = /^(sh|ny|[bdfjlnprstvz])w([aeiou])/.exec(r))){ i += m[0].length; add(m[1] === "sh" ? 9 : m[1] === "ny" ? 2 : ON[m[1]], EU); add(11, W[m[2]]); continue; }
      m = /^(shy|sh|ch|th|dh|gh|kh|ny|jy|cy|[bcdfghjklmnprstvwxyz])(w|y)?([aeiou])?/.exec(r); if (!m){ i++; continue; }
      let [all, c, g, v] = m; i += all.length;
      let l = c === "sh" || c === "shy" ? 9 : c === "ch" || c === "cy" ? 14 : c === "th" ? 10 : c === "dh" ? 3 : c === "gh" ? 0 : c === "kh" ? 18 : c === "ny" ? 2 : c === "jy" ? 12 : ON[c];
      if (!v){ add(l, EU); continue; }
      let tb = c === "sh" || c === "shy" || c === "cy" || c === "jy" || c === "ny" || c === "y" || g === "y" ? Y : V;
      if (g === "w" || c === "w") tb = W;
      if (c === "l" && o && tail(8)) {}
      if (c === "sh" && v === "i" && code === "sw") add(9, 16); else add(l, tb[v]);
    }
    return o; };
  return (text, known) => text.replace(/[A-Za-z][A-Za-z'’]*/g, w => (known && known.get(w.toLowerCase())) || word(w));
};
