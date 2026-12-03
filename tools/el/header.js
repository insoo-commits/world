/* Greek title banner: lang/el/header.svg (night) and header-day.svg (day). node tools/el/header.js
   An ancient temple on a rocky hill (like the Acropolis) on the left, the Aegean sea with a ferry and a small boat,
   a Cycladic island village on the right (white cube houses, blue domes, a windmill) and an olive tree in front
   (same size and layout idea as the other packs' banners). */
const fs = require("fs"), path = require("path");
const out = path.join(__dirname, "../../lang/el");
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function scene(day){
  const P = day ? {s0: "#5fb2ea", s1: "#b9e0f6", s2: "#f3ead8", sea: "#1f6fb2", sea2: "#69aee0", rock: "#c9b48a", rock2: "#a99268", temple: "#f2ead6", tshade: "#d8cba9",
                   house: "#ffffff", hshade: "#dfe6ee", dome: "#1f57c3", door: "#2f6fd0", hill: "#d9c79c", hill2: "#bfa877", olive: "#6f8a3a", olive2: "#57702b", trunk: "#7a5a36", ferry: "#ffffff", fstripe: "#1f57c3", cloud: "#ffffff", mill: "#f4efe4"}
                : {s0: "#0a1631", s1: "#1b2d52", s2: "#3d4b66", sea: "#0f2a4a", sea2: "#2a4f78", rock: "#4b4536", rock2: "#3b3629", temple: "#cfc6ae", tshade: "#9f977f",
                   house: "#d6dbe4", hshade: "#a9b1bf", dome: "#2b4f9c", door: "#33508c", hill: "#4a4334", hill2: "#3a3428", olive: "#2f3d1f", olive2: "#263218", trunk: "#3a2b1b", ferry: "#c9ced8", fstripe: "#2b4f9c", cloud: "#ffffff", mill: "#bfb8a8"};
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.s0}"/><stop offset=".62" stop-color="${P.s1}"/><stop offset="1" stop-color="${P.s2}"/></linearGradient></defs><rect width="1200" height="300" fill="url(#sky)"/>`;
  seed = 7;
  if (!day){ for (let i = 0; i < 90; i++) s += `<circle cx="${Math.round(rnd() * 1200)}" cy="${Math.round(rnd() * 140)}" r="${rnd() < .3 ? 1.5 : 1}" fill="#fff" opacity=".7"/>`;
    s += `<circle cx="640" cy="58" r="24" fill="#f3ecd2" opacity=".93"/><circle cx="651" cy="51" r="21" fill="${P.s0}" opacity=".9"/>`; }
  else { s += `<circle cx="640" cy="60" r="28" fill="#fff6d0" opacity=".95"/>`;
    for (const [cx, cy, k] of [[420, 58, .8], [860, 44, .9], [1100, 86, .6]]) s += `<g fill="${P.cloud}" opacity=".85"><ellipse cx="${cx}" cy="${cy}" rx="${60 * k}" ry="${14 * k}"/><ellipse cx="${cx - 20 * k}" cy="${cy - 10 * k}" rx="${28 * k}" ry="${16 * k}"/><ellipse cx="${cx + 18 * k}" cy="${cy - 8 * k}" rx="${24 * k}" ry="${12 * k}"/></g>`; }
  /* sea with light lines */
  s += `<rect x="0" y="206" width="1200" height="94" fill="${P.sea}"/>`;
  for (const [x, y, w] of [[380, 222, 120], [560, 236, 160], [470, 256, 110], [690, 250, 90], [420, 276, 140], [760, 228, 80]]) s += `<rect x="${x}" y="${y}" width="${w}" height="2" rx="1" fill="${P.sea2}" opacity=".7"/>`;
  /* rocky hill with the temple (columns, a roof edge) */
  s += `<path d="M0 300 L0 150 Q40 126 90 132 L300 128 Q350 140 372 176 Q390 210 420 224 L430 300Z" fill="${P.rock}"/><path d="M0 300 L0 200 Q120 186 220 206 Q330 226 430 300Z" fill="${P.rock2}"/>`;
  s += `<rect x="70" y="124" width="230" height="8" fill="${P.tshade}"/><rect x="76" y="118" width="218" height="7" fill="${P.temple}"/><rect x="82" y="112" width="206" height="7" fill="${P.tshade}"/>`;
  s += `<g fill="${P.temple}">` + [...Array(9)].map((_, i) => `<rect x="${92 + i * 23}" y="${i === 6 ? 76 : 56}" width="10" height="${i === 6 ? 36 : 56}"/>`).join("") + `</g>`;
  s += `<rect x="86" y="44" width="134" height="8" fill="${P.temple}"/><rect x="86" y="52" width="134" height="4" fill="${P.tshade}"/><rect x="246" y="44" width="38" height="8" fill="${P.temple}"/><rect x="246" y="52" width="38" height="4" fill="${P.tshade}"/>`;
  /* a ferry and a small boat */
  s += `<path d="M560 214 L700 214 L690 230 L572 230Z" fill="${P.ferry}"/><rect x="580" y="200" width="90" height="14" fill="${P.ferry}"/><rect x="596" y="190" width="50" height="10" fill="${P.ferry}"/>` +
       `<rect x="562" y="220" width="134" height="4" fill="${P.fstripe}"/><rect x="636" y="180" width="8" height="10" fill="${P.fstripe}"/>` + [0, 1, 2, 3, 4, 5].map(i => `<rect x="${586 + i * 13}" y="204" width="7" height="5" rx="1" fill="${P.fstripe}" opacity=".7"/>`).join("") +
       `<path d="M470 262 L516 262 L508 270 L478 270Z" fill="${P.ferry}"/><path d="M492 262 L492 236 L508 258Z" fill="${P.ferry}"/>`;
  /* island hill on the right with a white village, blue domes and a windmill */
  s += `<path d="M780 300 L800 214 Q860 150 960 140 Q1080 132 1200 160 L1200 300Z" fill="${P.hill}"/><path d="M840 300 Q900 232 1010 226 Q1110 220 1200 240 L1200 300Z" fill="${P.hill2}"/>`;
  const H = [[840, 206, 34, 26], [880, 194, 30, 34], [914, 182, 36, 28], [952, 172, 30, 30], [986, 166, 38, 26], [1028, 170, 30, 32], [1062, 176, 34, 26], [1100, 182, 30, 30],
             [860, 236, 36, 28], [900, 226, 30, 30], [938, 214, 38, 30], [980, 206, 32, 30], [1016, 206, 36, 28], [1056, 212, 32, 30], [1092, 214, 36, 28], [1134, 206, 30, 32]];
  for (const [x, y, w, h] of H){ s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${P.house}"/><rect x="${x + w - 7}" y="${y}" width="7" height="${h}" fill="${P.hshade}"/><rect x="${x + 6}" y="${y + h - 12}" width="7" height="12" rx="1" fill="${P.door}"/><rect x="${x + 17}" y="${y + 7}" width="6" height="6" fill="${P.door}" opacity=".85"/>`; }
  /* two blue-domed chapels */
  for (const [x, y] of [[952, 172], [1028, 170]]) s += `<path d="M${x + 1} ${y} A14 14 0 0 1 ${x + 29} ${y}Z" fill="${P.dome}"/><rect x="${x + 14}" y="${y - 22}" width="2" height="9" fill="${P.house}"/><rect x="${x + 11}" y="${y - 19}" width="8" height="2" fill="${P.house}"/>`;
  /* windmill */
  s += `<rect x="1150" y="146" width="22" height="34" fill="${P.mill}"/><path d="M1148 146 L1161 134 L1174 146Z" fill="${P.rock2}"/>` +
       [0, 60, 120, 180, 240, 300].map(a => `<path d="M1161 140 L1161 108" stroke="${P.mill}" stroke-width="3" transform="rotate(${a} 1161 140)"/>`).join("");
  /* an olive tree in front of the sea */
  s += `<path d="M450 300 Q446 270 458 250 Q452 238 440 232" stroke="${P.trunk}" stroke-width="7" fill="none"/><path d="M458 250 Q470 238 486 236" stroke="${P.trunk}" stroke-width="5" fill="none"/>`;
  for (const [cx, cy, r] of [[436, 226, 18], [458, 218, 20], [484, 228, 17], [470, 238, 14], [446, 240, 13]]) s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${cy < 225 ? P.olive : P.olive2}"/>`;
  s += `</svg>`;
  return s;
}
fs.mkdirSync(out, {recursive: true});
fs.writeFileSync(path.join(out, "header.svg"), scene(false));
fs.writeFileSync(path.join(out, "header-day.svg"), scene(true));
console.log("lang/el/header.svg, header-day.svg");
