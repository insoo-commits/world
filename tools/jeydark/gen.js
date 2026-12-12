/* v1.160.0 (RYU 2026-12-12): SpeakWorld dark screen = JeyCampus dark colours.
   JeyCampus builds each language's dark palette by turning its English (blue) colours to the language's hue in OKLCH
   (kor-app-en src/palette.js). This makes the same palette for every SpeakWorld language: languages that JeyCampus also has
   use JeyCampus's own hue table (so a pair is identical), the others take the hue/colourfulness of their SpeakWorld colour.
   Output: CSS custom properties --J-* per html.L-<code>, pasted into index.html (block "v1.160.0 Jey dark palette").
   Run: node tools/jeydark/gen.js */
const PAL = require("/home/user/kor-app-en/src/palette.js");
const SWL = []; global.window = {}; global.document = {documentElement:{classList:{add(){}},style:{setProperty(){}}}};
const src = require("fs").readFileSync(__dirname + "/../../langs.js", "utf8");
for (const m of src.matchAll(/code:"([a-z]+)"[^\n]*?c:"(#[0-9A-Fa-f]{6})"/g)) if (!SWL.find(x => x[0] === m[1])) SWL.push([m[1], m[2]]);
const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
/* OKLCH of a colour (palette.js keeps toLch private, so a copy) */
const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
function lch([r, g, b]){ r = lin(r); g = lin(g); b = lin(b);
  const l = Math.cbrt(0.4122214708*r+0.5363325363*g+0.0514459929*b), m = Math.cbrt(0.2119034982*r+0.6806995451*g+0.1073969566*b), s = Math.cbrt(0.0883024619*r+0.2817188376*g+0.6299787005*b);
  const A = 1.9779984951*l-2.4285922050*m+0.4505937099*s, B = 0.0259040371*l+0.7827717662*m-0.8086757660*s;
  return [Math.hypot(A, B), (Math.atan2(B, A)*180/Math.PI+360)%360]; }
/* JeyCampus English dark colours (kor-app-en dark :root, data-c unset) */
const EN = {acc:"#8CC4F0", soft:"#15314F", bg:"#0C141F", sheet:"#141F2C", line:"#22364D", line2:"#2C425C", tint:"#18293D", raise:"#101924",
  a1:"#0072B1", a2:"#4EA3E0", ink:"#C4CAD7", mut:"#8892A6", deep:"#0A2D52",
  mi:"#E3ECF5", mm:"#98A8BC", mdeep:"#06182C"};
const C0 = lch(h("#005595"))[0];
let out = "";
for (const [code, c] of SWL){
  let t = PAL.HUES[code];
  if (!t && code !== "en"){ const [C, H] = lch(h(c)); t = {h: H, k: C / C0}; }
  const v = Object.entries(EN).map(([k, x]) => "--J-" + k + ":" + (t ? PAL.hex(PAL.turn(h(x), t)) : x)).join(";");
  out += "html.L-" + code + "{" + v + "}\n";
  console.error(code, c, t ? (PAL.HUES[code] ? "Jey hue" : "own hue " + t.h.toFixed(0) + " k" + t.k.toFixed(2)) : "English", "main=", t ? PAL.hex(PAL.turn(h("#005595"), t)) : "#005595");
}
process.stdout.write(out);
