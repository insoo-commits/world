/* Mongolian title banner: lang/mn/header.svg (night) and header-day.svg (day). node tools/mn/header.js
   Steppe hills, three gers, an ovoo and horses under a wide sky (same size and layout idea as the other packs' banners). */
const fs = require("fs"), path = require("path");
const out = path.join(__dirname, "../../lang/mn");
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function ger(x, y, s, wall, roof, door, band){
  const w = 70 * s, h = 30 * s, r = 22 * s;
  return `<path d="M${x - w / 2} ${y} L${x - w / 2} ${y - h} Q${x} ${y - h - r * 1.6} ${x + w / 2} ${y - h} L${x + w / 2} ${y}Z" fill="${wall}"/>` +
    `<path d="M${x - w / 2} ${y - h} Q${x} ${y - h - r * 1.6} ${x + w / 2} ${y - h} Q${x} ${y - h - r * 0.7} ${x - w / 2} ${y - h}Z" fill="${roof}"/>` +
    `<rect x="${x - w / 2}" y="${y - h * 0.62}" width="${w}" height="${3 * s}" fill="${band}"/>` +
    `<rect x="${x - 7 * s}" y="${y - 20 * s}" width="${14 * s}" height="${20 * s}" fill="${door}"/>` +
    `<rect x="${x - 3 * s}" y="${y - h - r * 0.85}" width="${6 * s}" height="${4 * s}" fill="${band}" opacity=".8"/>`;
}
function horse(x, y, s, c, flip){
  const f = flip ? -1 : 1, X = v => x + v * s * f, Y = v => y + v * s;
  return `<path d="M${X(-18)} ${Y(-14)} Q${X(0)} ${Y(-20)} ${X(16)} ${Y(-15)} L${X(22)} ${Y(-26)} L${X(29)} ${Y(-27)} L${X(30)} ${Y(-22)} L${X(24)} ${Y(-19)} L${X(20)} ${Y(-6)} L${X(-16)} ${Y(-6)} Q${X(-24)} ${Y(-10)} ${X(-26)} ${Y(-2)} L${X(-22)} ${Y(-12)}Z" fill="${c}"/>` +
    [[-14, 0], [-9, 0], [12, 0], [17, 0]].map(([a]) => `<rect x="${Math.min(X(a), X(a + 2.6))}" y="${Y(-8)}" width="${2.6 * s}" height="${13 * s}" fill="${c}"/>`).join("");
}
function scene(day){
  const P = day ? {s0: "#8ec5ee", s1: "#cfe8f7", s2: "#f4efdc", far: "#a9bfa8", mid: "#8fae7a", near: "#6f9a5a", front: "#5b8448", wall: "#ffffff", roof: "#e9e3d3", door: "#c0392b", band: "#2c6fb0", horse: "#5a4632", ovoo: "#8b8578", cloud: "#ffffff"}
                : {s0: "#0b1630", s1: "#1d2f55", s2: "#4a5a6e", far: "#2e3d52", mid: "#26364a", near: "#1c2a3a", front: "#141f2c", wall: "#d9d4c6", roof: "#b9b2a0", door: "#7a2a22", band: "#2c4f80", horse: "#0c131c", ovoo: "#3a4456", cloud: "#ffffff"};
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.s0}"/><stop offset=".62" stop-color="${P.s1}"/><stop offset="1" stop-color="${P.s2}"/></linearGradient></defs><rect width="1200" height="300" fill="url(#sky)"/>`;
  seed = 7;
  if (!day){ for (let i = 0; i < 90; i++) s += `<circle cx="${Math.round(rnd() * 1200)}" cy="${Math.round(rnd() * 150)}" r="${rnd() < .3 ? 1.5 : 1}" fill="#fff" opacity=".7"/>`;
    s += `<circle cx="960" cy="70" r="26" fill="#f3ecd2" opacity=".93"/><circle cx="972" cy="62" r="23" fill="${P.s0}" opacity=".9"/>`; }
  else { s += `<circle cx="960" cy="70" r="30" fill="#fff6d0" opacity=".95"/>`;
    for (const [cx, cy, k] of [[240, 70, 1], [610, 48, .8], [1080, 110, .7]]) s += `<g fill="${P.cloud}" opacity=".85"><ellipse cx="${cx}" cy="${cy}" rx="${60 * k}" ry="${14 * k}"/><ellipse cx="${cx - 20 * k}" cy="${cy - 10 * k}" rx="${28 * k}" ry="${16 * k}"/><ellipse cx="${cx + 18 * k}" cy="${cy - 8 * k}" rx="${24 * k}" ry="${13 * k}"/></g>`; }
  /* far mountains, rolling steppe hills */
  s += `<path d="M0 300 L0 190 Q90 150 180 178 Q260 140 360 170 Q470 120 580 165 Q690 140 790 172 Q900 130 1010 168 Q1110 145 1200 175 L1200 300Z" fill="${P.far}"/>`;
  s += `<path d="M0 300 L0 220 Q150 192 300 214 Q450 196 600 220 Q760 198 900 218 Q1050 200 1200 214 L1200 300Z" fill="${P.mid}"/>`;
  s += `<path d="M0 300 L0 246 Q200 230 420 248 Q640 232 840 250 Q1020 236 1200 248 L1200 300Z" fill="${P.near}"/>`;
  /* gers */
  s += ger(690, 246, 1.25, P.wall, P.roof, P.door, P.band) + ger(800, 249, 1, P.wall, P.roof, P.door, P.band) + ger(882, 251, .78, P.wall, P.roof, P.door, P.band);
  /* ovoo: stacked stones with a pole and blue cloth */
  s += `<path d="M150 250 L200 250 L188 232 L180 222 L170 222 L162 232Z" fill="${P.ovoo}"/><rect x="174" y="186" width="3" height="40" fill="${P.horse}"/><path d="M177 190 Q190 196 186 206" stroke="#3d7fd0" stroke-width="3" fill="none"/><path d="M174 194 Q162 200 166 210" stroke="#3d7fd0" stroke-width="2.5" fill="none"/>`;
  /* horses */
  s += horse(330, 256, 1.2, P.horse, false) + horse(400, 261, 1.05, P.horse, true) + horse(1060, 256, 1.15, P.horse, false);
  s += `<path d="M0 300 L0 270 Q200 262 400 270 T800 270 T1200 270 L1200 300Z" fill="${P.front}"/></svg>`;
  return s;
}
fs.mkdirSync(out, {recursive: true});
fs.writeFileSync(path.join(out, "header.svg"), scene(false));
fs.writeFileSync(path.join(out, "header-day.svg"), scene(true));
console.log("lang/mn/header.svg, header-day.svg");
